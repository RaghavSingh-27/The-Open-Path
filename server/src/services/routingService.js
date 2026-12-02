import { SNAP_DISTANCE_M } from '../config/constants.js';
import { dijkstra } from '../algorithms/dijkstra.js';
import {
  edgeCost,
  isEdgeAllowed,
  isOpenEdge,
  normalizeProfile,
} from '../algorithms/constraints.js';
import {
  buildExplanation,
  buildRouteGeometry,
  buildRouteSteps,
  explainNoRoute,
} from '../algorithms/explain.js';
import { getGraph, snapCoordsToNearestNode } from './graphService.js';
import { ApiError } from '../utils/ApiError.js';

export function computeRouteFromGraph(graph, { fromId, toId, profile }) {
  const appliedProfile = normalizeProfile(profile);

  const baseline = dijkstra(graph.adj, fromId, toId, {
    isAllowed: (edge) => isOpenEdge(edge),
    cost: edgeCost,
  });

  const accessible = dijkstra(graph.adj, fromId, toId, {
    isAllowed: (edge, dir) => isEdgeAllowed(edge, dir, appliedProfile),
    cost: edgeCost,
  });

  if (!accessible) {
    return explainNoRoute(graph, fromId, toId, appliedProfile);
  }

  const geometry = buildRouteGeometry(accessible, graph.nodes);
  const steps = buildRouteSteps(accessible, graph.nodes);
  const explanation = buildExplanation(baseline, accessible, appliedProfile);

  return {
    found: true,
    nodes: accessible.nodes,
    edges: accessible.edges.map((e) => String(e._id)),
    geometry,
    distanceM: Math.round(accessible.totalCost),
    baselineDistanceM: baseline ? Math.round(baseline.totalCost) : Math.round(accessible.totalCost),
    steps,
    explanation,
    appliedProfile,
    warnings: [],
  };
}

export async function findAccessibleRoute({
  fromId,
  toId,
  fromCoords,
  toCoords,
  profile,
  userProfile,
}) {
  const graph = await getGraph();
  const warnings = [];

  let resolvedFromId = fromId ? String(fromId) : null;
  let resolvedToId = toId ? String(toId) : null;

  if (!resolvedFromId && fromCoords) {
    const snapped = snapCoordsToNearestNode(graph, fromCoords);
    if (!snapped) {
      throw new ApiError(400, 'NO_CAMPUS_NODES', 'No campus navigation nodes are available.');
    }
    if (snapped.distanceM > SNAP_DISTANCE_M) {
      throw new ApiError(
        400,
        'OUT_OF_CAMPUS_BOUNDS',
        `Your current location is ${snapped.distanceM} m away from the nearest mapped campus node (${snapped.place.name}), exceeding the ${SNAP_DISTANCE_M} m pilot boundary. Please select a starting place manually.`
      );
    }
    resolvedFromId = String(snapped.place._id);
    if (snapped.distanceM > 20) {
      warnings.push(
        `Starting from nearest mapped node: ${snapped.place.name} (${snapped.distanceM} m away).`
      );
    }
  }

  if (!resolvedToId && toCoords) {
    const snapped = snapCoordsToNearestNode(graph, toCoords);
    if (!snapped || snapped.distanceM > SNAP_DISTANCE_M) {
      throw new ApiError(
        400,
        'OUT_OF_CAMPUS_BOUNDS',
        'Destination coordinates are outside the mapped campus pilot area.'
      );
    }
    resolvedToId = String(snapped.place._id);
  }

  if (!resolvedFromId || !resolvedToId) {
    throw new ApiError(
      400,
      'INVALID_ROUTE_QUERY',
      'Select both a starting location and a destination.'
    );
  }

  if (!graph.nodes.has(resolvedFromId)) {
    throw new ApiError(404, 'PLACE_NOT_FOUND', 'Starting place could not be found.');
  }

  if (!graph.nodes.has(resolvedToId)) {
    throw new ApiError(404, 'PLACE_NOT_FOUND', 'Destination place could not be found.');
  }

  if (resolvedFromId === resolvedToId) {
    throw new ApiError(
      400,
      'SAME_ORIGIN_DESTINATION',
      'Starting location and destination must differ.'
    );
  }

  const effectiveProfile = profile || userProfile || {};
  const result = computeRouteFromGraph(graph, {
    fromId: resolvedFromId,
    toId: resolvedToId,
    profile: effectiveProfile,
  });

  if (result.found && warnings.length > 0) {
    result.warnings = [...warnings, ...(result.warnings || [])];
  }

  return result;
}
