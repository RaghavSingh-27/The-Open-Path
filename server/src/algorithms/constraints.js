import {
  DEFAULT_ACCESSIBILITY_PROFILE,
  DEFAULT_MAX_SLOPE,
  MIN_WHEELCHAIR_WIDTH_M,
} from '../config/constants.js';

export function normalizeProfile(rawProfile = {}) {
  return {
    wheelchair: Boolean(rawProfile?.wheelchair),
    avoidStairs: Boolean(rawProfile?.avoidStairs),
    requireRamps: Boolean(rawProfile?.requireRamps),
    avoidSteep:
      rawProfile?.avoidSteep !== undefined
        ? Boolean(rawProfile.avoidSteep)
        : DEFAULT_ACCESSIBILITY_PROFILE.avoidSteep,
    maxSlopePercent: Number(
      rawProfile?.maxSlopePercent ?? DEFAULT_MAX_SLOPE
    ),
  };
}

/**
 * Compute effective uphill slope in percent for a directed traversal.
 * Forward uses stored slopePercent; reverse negates it.
 */
export function getDirectionalSlope(edge, dir = 'forward') {
  const rawSlope = Number(edge?.slopePercent ?? 0);
  return dir === 'reverse' ? -rawSlope : rawSlope;
}

/**
 * Return structured constraint violation reasons for an edge in a given direction.
 * Empty array means the edge is usable.
 */
export function diagnoseEdgeViolations(edge, dir = 'forward', rawProfile = {}) {
  const profile = normalizeProfile(rawProfile);
  const violations = [];

  if (edge.status === 'blocked') {
    violations.push('blocked');
  } else if (edge.status === 'under_repair') {
    violations.push('under_repair');
  }

  if ((profile.wheelchair || profile.avoidStairs) && edge.hasStairs) {
    violations.push('stairs');
  }

  const hasElevationChange =
    Boolean(edge.hasStairs) ||
    Math.abs(Number(edge.slopePercent ?? 0)) > 2 ||
    edge.type === 'ramp' ||
    edge.type === 'steps';

  if (profile.requireRamps && hasElevationChange && !edge.hasRamp && !edge.hasLift) {
    violations.push('missing_ramp');
  }

  const effectiveSlope = getDirectionalSlope(edge, dir);
  if ((profile.avoidSteep || profile.wheelchair) && effectiveSlope > profile.maxSlopePercent) {
    violations.push('steep_slope');
  }

  if (
    profile.wheelchair &&
    typeof edge.widthM === 'number' &&
    edge.widthM > 0 &&
    edge.widthM < MIN_WHEELCHAIR_WIDTH_M
  ) {
    violations.push('narrow_width');
  }

  return violations;
}

export function isOpenEdge(edge) {
  return edge?.status === 'open';
}

export function isEdgeAllowed(edge, dir = 'forward', profile = {}) {
  return diagnoseEdgeViolations(edge, dir, profile).length === 0;
}

export function edgeCost(edge) {
  const len = Number(edge?.lengthM ?? 0);
  return len > 0 ? len : 1;
}
