import { dijkstra } from './dijkstra.js';
import {
  diagnoseEdgeViolations,
  edgeCost,
  getDirectionalSlope,
  isEdgeAllowed,
  normalizeProfile,
} from './constraints.js';

function coordsEqual(a, b) {
  return (
    Array.isArray(a) &&
    Array.isArray(b) &&
    a.length >= 2 &&
    b.length >= 2 &&
    Math.abs(a[0] - b[0]) < 1e-7 &&
    Math.abs(a[1] - b[1]) < 1e-7
  );
}

export function buildRouteGeometry(pathResult, nodesMap) {
  const coordinates = [];

  for (let i = 0; i < pathResult.edges.length; i += 1) {
    const edge = pathResult.edges[i];
    const dir = pathResult.dirs[i];
    const rawCoords = edge.geometry?.coordinates;

    let segmentCoords = Array.isArray(rawCoords) && rawCoords.length >= 2 ? [...rawCoords] : [];
    if (segmentCoords.length < 2) {
      const fromPlace = nodesMap.get(String(pathResult.nodes[i]));
      const toPlace = nodesMap.get(String(pathResult.nodes[i + 1]));
      if (fromPlace?.location?.coordinates && toPlace?.location?.coordinates) {
        segmentCoords = [fromPlace.location.coordinates, toPlace.location.coordinates];
      }
    } else if (dir === 'reverse') {
      segmentCoords.reverse();
    }

    for (const pt of segmentCoords) {
      if (coordinates.length === 0 || !coordsEqual(coordinates[coordinates.length - 1], pt)) {
        coordinates.push(pt);
      }
    }
  }

  return coordinates;
}

export function buildRouteSteps(pathResult, nodesMap) {
  const steps = [];

  for (let i = 0; i < pathResult.edges.length; i += 1) {
    const edge = pathResult.edges[i];
    const dir = pathResult.dirs[i];
    const fromPlace = nodesMap.get(String(pathResult.nodes[i]));
    const toPlace = nodesMap.get(String(pathResult.nodes[i + 1]));
    const fromName = fromPlace?.name || 'Origin';
    const toName = toPlace?.name || 'Destination';
    const slope = Math.abs(getDirectionalSlope(edge, dir));
    const surfaceLabel = (edge.surface || 'paved').replace(/_/g, ' ');
    const featureNote = edge.hasLift
      ? 'via lift'
      : edge.hasRamp
        ? `ramp, ${slope}% slope`
        : edge.hasStairs
          ? `${edge.stairCount || 'multiple'} stairs`
          : `${slope}% slope`;

    if (i === 0) {
      steps.push(
        `Start at ${fromName} and follow ${edge.name} (${Math.round(edge.lengthM)} m, ${surfaceLabel}, ${featureNote}) toward ${toName}.`
      );
    } else if (i === pathResult.edges.length - 1) {
      steps.push(
        `Continue along ${edge.name} (${Math.round(edge.lengthM)} m, ${surfaceLabel}, ${featureNote}) to reach ${toName}.`
      );
    } else {
      steps.push(
        `At ${fromName}, take ${edge.name} (${Math.round(edge.lengthM)} m, ${surfaceLabel}, ${featureNote}) toward ${toName}.`
      );
    }
  }

  return steps;
}

function describeViolations(violations, edge, dir, profile) {
  const parts = [];
  if (violations.includes('stairs')) {
    parts.push(
      edge.stairCount ? `${edge.stairCount} stairs on ${edge.name}` : `stairs on ${edge.name}`
    );
  }
  if (violations.includes('steep_slope')) {
    const slope = getDirectionalSlope(edge, dir);
    parts.push(`${slope}% uphill slope on ${edge.name} (exceeds ${profile.maxSlopePercent}% limit)`);
  }
  if (violations.includes('missing_ramp')) {
    parts.push(`no ramp or lift on ${edge.name}`);
  }
  if (violations.includes('narrow_width')) {
    parts.push(`narrow width (${edge.widthM} m) on ${edge.name}`);
  }
  if (violations.includes('blocked')) {
    parts.push(`verified barrier blocking ${edge.name}`);
  }
  if (violations.includes('under_repair')) {
    parts.push(`${edge.name} currently under repair`);
  }
  return parts;
}

export function buildExplanation(baseline, accessible, rawProfile) {
  const profile = normalizeProfile(rawProfile);
  const totalM = Math.round(accessible.totalCost);

  const hasMobilityFilter =
    profile.wheelchair || profile.avoidStairs || profile.requireRamps || profile.avoidSteep;

  if (!hasMobilityFilter) {
    return `Shortest open campus route (${totalM} m) calculated with no mobility restrictions active.`;
  }

  if (baseline) {
    const baseM = Math.round(baseline.totalCost);
    const sameEdges =
      baseline.edges.length === accessible.edges.length &&
      baseline.edges.every((e, i) => String(e._id) === String(accessible.edges[i]._id));

    if (sameEdges || totalM <= baseM) {
      return `The shortest open route (${totalM} m) already satisfies your accessibility preferences.`;
    }

    const extraM = totalM - baseM;
    const avoidedReasons = [];
    for (let i = 0; i < baseline.edges.length; i += 1) {
      const edge = baseline.edges[i];
      const dir = baseline.dirs[i];
      const violations = diagnoseEdgeViolations(edge, dir, profile);
      if (violations.length > 0) {
        avoidedReasons.push(...describeViolations(violations, edge, dir, profile));
      }
    }

    const uniqueReasons = [...new Set(avoidedReasons)];
    if (uniqueReasons.length > 0) {
      return `This accessible route (${totalM} m) is ${extraM} m longer than the unrestricted shortest path (${baseM} m) because it avoids ${uniqueReasons.join('; ')}.`;
    }
    return `This accessible route (${totalM} m) is ${extraM} m longer than the unrestricted path (${baseM} m) to match your mobility preferences.`;
  }

  return `Accessible route found (${totalM} m) matching your mobility profile.`;
}

function formatBlockerCause(edge, dir, profile) {
  if (edge.status === 'blocked') {
    const activeReport = Array.isArray(edge.activeBlockingReports)
      ? edge.activeBlockingReports[0]
      : null;
    if (activeReport && typeof activeReport === 'object' && activeReport.description) {
      return `Blocked by verified barrier report: ${activeReport.description}`;
    }
    return 'Pathway is currently marked blocked by verified community report or admin.';
  }
  if (edge.status === 'under_repair') {
    return 'Pathway is currently marked under repair.';
  }

  const violations = diagnoseEdgeViolations(edge, dir, profile);
  const reasons = describeViolations(violations, edge, dir, profile);
  return reasons.length > 0
    ? `Violates accessibility profile (${reasons.join(', ')})`
    : 'Unavailable for selected preferences';
}

export function explainNoRoute(graph, fromId, toId, rawProfile) {
  const profile = normalizeProfile(rawProfile);
  const { adj, nodes } = graph;
  const toName = nodes.get(String(toId))?.name || 'the destination';

  // 1. Check if a route would exist under the user's mobility profile if blocked/repair statuses were cleared
  const profileCompliantIgnoringStatus = dijkstra(adj, fromId, toId, {
    isAllowed: (edge, dir) =>
      diagnoseEdgeViolations(edge, dir, profile).every(
        (v) => v === 'blocked' || v === 'under_repair'
      ),
    cost: (edge) =>
      edgeCost(edge) + (edge.status === 'open' ? 0 : 100000),
  });

  // 2. Fall back to minimum-violation path across the physical graph
  const diagnosticPath =
    profileCompliantIgnoringStatus ||
    dijkstra(adj, fromId, toId, {
      isAllowed: () => true,
      cost: (edge, dir) => {
        const violations = diagnoseEdgeViolations(edge, dir, profile);
        const penalty = violations.reduce(
          (sum, v) => sum + (v === 'blocked' || v === 'under_repair' ? 100000 : 10000),
          0
        );
        return edgeCost(edge) + penalty;
      },
    });

  if (!diagnosticPath) {
    return {
      found: false,
      reason: `No connected pathway exists between the selected origin and ${toName} in the campus graph.`,
      blockers: [],
      appliedProfile: profile,
    };
  }

  const blockers = [];
  for (let i = 0; i < diagnosticPath.edges.length; i += 1) {
    const edge = diagnosticPath.edges[i];
    const dir = diagnosticPath.dirs[i];
    if (!isEdgeAllowed(edge, dir, profile)) {
      blockers.push({
        pathwayId: String(edge._id),
        pathwayName: edge.name,
        cause: formatBlockerCause(edge, dir, profile),
      });
    }
  }

  const hasVerifiedBlocker = blockers.some(
    (b) =>
      b.cause.toLowerCase().includes('blocked') || b.cause.toLowerCase().includes('repair')
  );

  const reason = hasVerifiedBlocker
    ? `No accessible route could be found to ${toName} because connecting pathway(s) are currently blocked or under repair.`
    : `No accessible route could be found to ${toName} that satisfies all selected mobility constraints.`;

  return {
    found: false,
    reason,
    blockers,
    appliedProfile: profile,
  };
}
