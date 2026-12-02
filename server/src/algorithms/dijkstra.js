import { MinHeap } from './minHeap.js';

/**
 * Generic Dijkstra shortest-path search over an adjacency list graph.
 * Pure algorithm with zero Express or Mongoose dependencies.
 *
 * @param {Map<string, Array<{ to: string, edge: object, dir: 'forward'|'reverse' }>>} adj
 * @param {string} srcId
 * @param {string} dstId
 * @param {{ isAllowed?: Function, cost?: Function }} options
 * @returns {{ nodes: string[], edges: object[], dirs: string[], totalCost: number } | null}
 */
export function dijkstra(adj, srcId, dstId, { isAllowed = () => true, cost = (e) => e.lengthM } = {}) {
  const src = String(srcId);
  const dst = String(dstId);

  if (!adj.has(src) || !adj.has(dst)) {
    return null;
  }

  if (src === dst) {
    return {
      nodes: [src],
      edges: [],
      dirs: [],
      totalCost: 0,
    };
  }

  const dist = new Map();
  const prev = new Map(); // nodeId -> { from: string, edge: object, dir: string }
  const visited = new Set();
  const heap = new MinHeap((a, b) => a[0] - b[0]);

  dist.set(src, 0);
  heap.push([0, src]);

  while (!heap.isEmpty()) {
    const [currentDist, u] = heap.pop();

    if (visited.has(u)) {
      continue;
    }
    visited.add(u);

    if (u === dst) {
      return reconstructPath(prev, src, dst, currentDist);
    }

    const neighbors = adj.get(u) || [];
    for (const neighbor of neighbors) {
      const { to, edge, dir } = neighbor;
      if (visited.has(to)) {
        continue;
      }
      if (!isAllowed(edge, dir)) {
        continue;
      }

      const weight = Number(cost(edge, dir));
      if (!Number.isFinite(weight) || weight < 0) {
        continue;
      }

      const nextDist = currentDist + weight;
      const knownDist = dist.has(to) ? dist.get(to) : Infinity;

      if (nextDist < knownDist) {
        dist.set(to, nextDist);
        prev.set(to, { from: u, edge, dir });
        heap.push([nextDist, to]);
      }
    }
  }

  return null;
}

export function reconstructPath(prev, src, dst, totalCost) {
  const nodes = [];
  const edges = [];
  const dirs = [];

  let cursor = dst;
  while (cursor !== src) {
    const step = prev.get(cursor);
    if (!step) {
      return null;
    }
    nodes.push(cursor);
    edges.push(step.edge);
    dirs.push(step.dir);
    cursor = step.from;
  }
  nodes.push(src);

  nodes.reverse();
  edges.reverse();
  dirs.reverse();

  return {
    nodes,
    edges,
    dirs,
    totalCost,
  };
}
