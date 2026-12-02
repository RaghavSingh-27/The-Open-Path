import { describe, expect, it } from 'vitest';
import { MinHeap } from '../src/algorithms/minHeap.js';
import { dijkstra } from '../src/algorithms/dijkstra.js';
import {
  diagnoseEdgeViolations,
  getDirectionalSlope,
  isEdgeAllowed,
} from '../src/algorithms/constraints.js';
import { buildAdjacencyGraph } from '../src/services/graphService.js';
import { computeRouteFromGraph } from '../src/services/routingService.js';

describe('MinHeap priority queue', () => {
  it('pops items in ascending cost order', () => {
    const heap = new MinHeap();
    heap.push([12, 'D']);
    heap.push([2, 'C']);
    heap.push([8, 'B']);
    heap.push([1, 'A']);
    heap.push([5, 'E']);

    expect(heap.size()).toBe(5);
    expect(heap.pop()).toEqual([1, 'A']);
    expect(heap.pop()).toEqual([2, 'C']);
    expect(heap.pop()).toEqual([5, 'E']);
    expect(heap.pop()).toEqual([8, 'B']);
    expect(heap.pop()).toEqual([12, 'D']);
    expect(heap.isEmpty()).toBe(true);
    expect(heap.pop()).toBeNull();
  });
});

describe('Accessibility constraints', () => {
  it('negates slope for reverse traversal and enforces uphill limit', () => {
    const rampEdge = {
      _id: 'e1',
      name: 'East Ramp',
      lengthM: 60,
      hasStairs: false,
      hasRamp: true,
      hasLift: false,
      slopePercent: 7,
      widthM: 1.5,
      status: 'open',
    };

    expect(getDirectionalSlope(rampEdge, 'forward')).toBe(7);
    expect(getDirectionalSlope(rampEdge, 'reverse')).toBe(-7);

    // Uphill 7% exceeds 5% limit, downhill -7% is permitted
    expect(isEdgeAllowed(rampEdge, 'forward', { avoidSteep: true, maxSlopePercent: 5 })).toBe(
      false
    );
    expect(isEdgeAllowed(rampEdge, 'reverse', { avoidSteep: true, maxSlopePercent: 5 })).toBe(
      true
    );
    expect(
      diagnoseEdgeViolations(rampEdge, 'forward', { avoidSteep: true, maxSlopePercent: 5 })
    ).toContain('steep_slope');
  });

  it('rejects stairs, narrow widths, blocked/under_repair edges, and missing ramps', () => {
    const stairsEdge = {
      _id: 'e-stairs',
      name: 'Steps',
      lengthM: 40,
      hasStairs: true,
      hasRamp: false,
      hasLift: false,
      slopePercent: 10,
      widthM: 1.8,
      status: 'open',
    };

    expect(isEdgeAllowed(stairsEdge, 'forward', { wheelchair: true })).toBe(false);
    expect(isEdgeAllowed(stairsEdge, 'forward', { avoidStairs: true })).toBe(false);
    expect(isEdgeAllowed(stairsEdge, 'forward', { wheelchair: false, avoidStairs: false, avoidSteep: false })).toBe(true);

    const narrowEdge = {
      _id: 'e-narrow',
      name: 'Narrow Alley',
      lengthM: 30,
      hasStairs: false,
      hasRamp: true,
      slopePercent: 1,
      widthM: 0.75,
      status: 'open',
    };
    expect(isEdgeAllowed(narrowEdge, 'forward', { wheelchair: true })).toBe(false);
    expect(diagnoseEdgeViolations(narrowEdge, 'forward', { wheelchair: true })).toContain(
      'narrow_width'
    );

    const blockedEdge = { ...narrowEdge, widthM: 2.0, status: 'blocked' };
    expect(isEdgeAllowed(blockedEdge, 'forward', { wheelchair: false, avoidSteep: false })).toBe(
      false
    );

    const noRampElevation = {
      _id: 'e-noramp',
      name: 'Steep Kerb',
      lengthM: 50,
      hasStairs: false,
      hasRamp: false,
      hasLift: false,
      slopePercent: 4,
      widthM: 1.5,
      status: 'open',
    };
    expect(isEdgeAllowed(noRampElevation, 'forward', { requireRamps: true })).toBe(false);
  });
});

describe('Dijkstra & routing engine', () => {
  function createSampleGraph() {
    const places = [
      { _id: 'A', name: 'Gate A', location: { type: 'Point', coordinates: [81.86, 25.49] } },
      { _id: 'B', name: 'Hall B', location: { type: 'Point', coordinates: [81.861, 25.491] } },
      { _id: 'C', name: 'Lawn C', location: { type: 'Point', coordinates: [81.861, 25.492] } },
      { _id: 'D', name: 'Library D', location: { type: 'Point', coordinates: [81.862, 25.492] } },
      { _id: 'E', name: 'Hostel E', location: { type: 'Point', coordinates: [81.863, 25.492] } },
    ];

    const pathways = [
      {
        _id: 'AB',
        name: 'Boulevard AB',
        from: 'A',
        to: 'B',
        bidirectional: true,
        lengthM: 100,
        hasStairs: false,
        hasRamp: true,
        slopePercent: 2,
        widthM: 2.5,
        status: 'open',
      },
      {
        _id: 'BD',
        name: 'Shortcut Stairs BD',
        from: 'B',
        to: 'D',
        bidirectional: true,
        lengthM: 80,
        hasStairs: true,
        stairCount: 14,
        hasRamp: false,
        slopePercent: 9,
        widthM: 1.8,
        status: 'open',
      },
      {
        _id: 'BC',
        name: 'North Ramp BC',
        from: 'B',
        to: 'C',
        bidirectional: true,
        lengthM: 90,
        hasStairs: false,
        hasRamp: true,
        slopePercent: 4,
        widthM: 1.8,
        status: 'open',
      },
      {
        _id: 'CD',
        name: 'Lawn Walk CD',
        from: 'C',
        to: 'D',
        bidirectional: true,
        lengthM: 60,
        hasStairs: false,
        hasRamp: true,
        slopePercent: 2,
        widthM: 2.0,
        status: 'open',
      },
      {
        _id: 'DE',
        name: 'Blocked East Path DE',
        from: 'D',
        to: 'E',
        bidirectional: true,
        lengthM: 75,
        hasStairs: false,
        hasRamp: true,
        slopePercent: 3,
        widthM: 2.0,
        status: 'blocked',
        activeBlockingReports: [{ description: 'Excavated trench across walkway' }],
      },
    ];

    return buildAdjacencyGraph(places, pathways);
  }

  it('finds shortest path when unrestricted and avoids stairs for wheelchair user', () => {
    const graph = createSampleGraph();

    const unrestricted = dijkstra(graph.adj, 'A', 'D', {
      isAllowed: (e) => e.status === 'open',
      cost: (e) => e.lengthM,
    });
    expect(unrestricted.nodes).toEqual(['A', 'B', 'D']);
    expect(unrestricted.totalCost).toBe(180);

    const wheelchairRoute = computeRouteFromGraph(graph, {
      fromId: 'A',
      toId: 'D',
      profile: { wheelchair: true, avoidStairs: true, requireRamps: true, avoidSteep: true, maxSlopePercent: 5 },
    });

    expect(wheelchairRoute.found).toBe(true);
    expect(wheelchairRoute.nodes).toEqual(['A', 'B', 'C', 'D']);
    expect(wheelchairRoute.distanceM).toBe(250);
    expect(wheelchairRoute.baselineDistanceM).toBe(180);
    expect(wheelchairRoute.steps).toHaveLength(3);
    expect(wheelchairRoute.explanation).toContain('70 m longer');
    expect(wheelchairRoute.explanation).toContain('14 stairs');
    expect(wheelchairRoute.geometry.length).toBeGreaterThanOrEqual(4);
  });

  it('returns structured no-route response when verified barrier disconnects destination', () => {
    const graph = createSampleGraph();

    const result = computeRouteFromGraph(graph, {
      fromId: 'A',
      toId: 'E',
      profile: { wheelchair: true, maxSlopePercent: 5 },
    });

    expect(result.found).toBe(false);
    expect(result.reason).toMatch(/blocked/i);
    expect(result.blockers).toHaveLength(1);
    expect(result.blockers[0].pathwayName).toBe('Blocked East Path DE');
    expect(result.blockers[0].cause).toContain('Excavated trench');
  });
});
