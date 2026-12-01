import { env } from '../src/config/environment.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { Place } from '../src/models/Place.js';
import { Pathway } from '../src/models/Pathway.js';

async function validateGraph() {
  await connectDatabase(env.MONGO_URI);
  const places = await Place.find().lean();
  const pathways = await Pathway.find().lean();

  const errors = [];
  const warnings = [];
  const placeIds = new Set(places.map((p) => String(p._id)));
  const adj = new Map();

  for (const p of places) {
    adj.set(String(p._id), []);
  }

  for (const edge of pathways) {
    const fromId = String(edge.from);
    const toId = String(edge.to);
    if (!placeIds.has(fromId) || !placeIds.has(toId)) {
      errors.push(`Pathway "${edge.name}" (${edge._id}) references missing place.`);
      continue;
    }
    if (fromId === toId) {
      warnings.push(`Pathway "${edge.name}" is a self-loop.`);
    }
    if (!edge.lengthM || edge.lengthM <= 0) {
      errors.push(`Pathway "${edge.name}" has invalid lengthM: ${edge.lengthM}`);
    }
    adj.get(fromId).push(toId);
    if (edge.bidirectional !== false) {
      adj.get(toId).push(fromId);
    }
  }

  // Check orphan nodes
  for (const p of places) {
    const degree = adj.get(String(p._id))?.length || 0;
    if (degree === 0) {
      warnings.push(`Orphan place "${p.name}" (${p.code}) has no connected pathways.`);
    }
  }

  // BFS reachability from first gate or first place
  if (places.length > 0) {
    const start = places.find((p) => p.type === 'gate') || places[0];
    const visited = new Set([String(start._id)]);
    const queue = [String(start._id)];
    while (queue.length > 0) {
      const curr = queue.shift();
      for (const nxt of adj.get(curr) || []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    const unreachable = places.filter((p) => !visited.has(String(p._id)));
    if (unreachable.length > 0) {
      warnings.push(
        `Unreachable places from ${start.name}: ${unreachable.map((u) => u.code).join(', ')}`
      );
    }
  }

  console.log(`Graph check: ${places.length} places, ${pathways.length} pathways.`);
  warnings.forEach((w) => console.warn(`WARN: ${w}`));
  errors.forEach((e) => console.error(`ERROR: ${e}`));

  await disconnectDatabase();
  process.exit(errors.length > 0 ? 1 : 0);
}

validateGraph().catch(async (err) => {
  console.error('Graph validation failed:', err);
  await disconnectDatabase();
  process.exit(1);
});
