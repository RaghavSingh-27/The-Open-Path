import { Place } from '../models/Place.js';
import { Pathway } from '../models/Pathway.js';
import { haversineMeters } from '../utils/haversine.js';

let cachedGraph = null;
let isDirty = true;

export function buildAdjacencyGraph(places, pathways) {
  const nodes = new Map();
  const adj = new Map();

  for (const place of places) {
    const id = String(place._id);
    nodes.set(id, place);
    adj.set(id, []);
  }

  for (const pathway of pathways) {
    const fromId = String(pathway.from);
    const toId = String(pathway.to);
    if (!adj.has(fromId) || !adj.has(toId)) {
      continue;
    }

    adj.get(fromId).push({
      to: toId,
      edge: pathway,
      dir: 'forward',
    });

    if (pathway.bidirectional !== false) {
      adj.get(toId).push({
        to: fromId,
        edge: pathway,
        dir: 'reverse',
      });
    }
  }

  return {
    nodes,
    adj,
    pathwayCount: pathways.length,
    builtAt: new Date().toISOString(),
  };
}

export async function buildGraphCache() {
  const [places, pathways] = await Promise.all([
    Place.find().lean(),
    Pathway.find()
      .populate('activeBlockingReports', 'category description status')
      .lean(),
  ]);

  cachedGraph = buildAdjacencyGraph(places, pathways);
  isDirty = false;
  return cachedGraph;
}

export async function getGraph() {
  if (!cachedGraph || isDirty) {
    return buildGraphCache();
  }
  return cachedGraph;
}

export function invalidateGraphCache() {
  isDirty = true;
}

export function clearGraphCache() {
  cachedGraph = null;
  isDirty = true;
}

export function getGraphStats() {
  return {
    loaded: Boolean(cachedGraph) && !isDirty,
    nodeCount: cachedGraph?.nodes?.size ?? 0,
    edgeCount: cachedGraph?.pathwayCount ?? 0,
    builtAt: cachedGraph?.builtAt ?? null,
  };
}

export function snapCoordsToNearestNode(graph, coords) {
  if (!Array.isArray(coords) || coords.length < 2) {
    return null;
  }
  let bestPlace = null;
  let bestDist = Infinity;

  for (const place of graph.nodes.values()) {
    const placeCoords = place.location?.coordinates;
    if (!Array.isArray(placeCoords) || placeCoords.length < 2) continue;
    const d = haversineMeters(coords, placeCoords);
    if (d < bestDist) {
      bestDist = d;
      bestPlace = place;
    }
  }

  if (!bestPlace) return null;
  return {
    place: bestPlace,
    distanceM: Math.round(bestDist),
  };
}
