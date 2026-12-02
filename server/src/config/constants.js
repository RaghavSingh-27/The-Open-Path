/**
 * Central domain constants and tunable thresholds for PathAble.
 * Keeping these values in one module makes verification and accessibility
 * policies transparent, configurable, and testable.
 */

export const REPORT_CATEGORIES = [
  'broken_ramp',
  'stairs',
  'narrow_pathway',
  'blocked_pathway',
  'uneven_surface',
  'blocked_path',
  'damaged_lift',
  'steep_slope',
  'damaged_footpath',
  'other',
];

export const REPORT_STATUSES = ['pending', 'verified', 'disputed', 'resolved', 'rejected'];

export const PATHWAY_STATUSES = ['open', 'blocked', 'under_repair'];

export const PLACE_TYPES = [
  'building',
  'entrance',
  'lift',
  'junction',
  'gate',
  'hostel',
  'facility',
];

export const VOTE_TYPES = ['confirm', 'dispute'];

export const USER_ROLES = ['user', 'admin'];

export const DEFAULT_ACCESSIBILITY_PROFILE = {
  wheelchair: false,
  avoidStairs: false,
  requireRamps: false,
  avoidSteep: true,
  maxSlopePercent: 5,
};

// Accessibility engineering thresholds (ADA 1:12 ramp / 1:20 gentle slope guidelines)
export const DEFAULT_MAX_SLOPE = Number(process.env.DEFAULT_MAX_SLOPE) || 5;
export const MAX_RAMP_SLOPE = Number(process.env.MAX_RAMP_SLOPE) || 8.33;
export const MIN_WHEELCHAIR_WIDTH_M = Number(process.env.MIN_WHEELCHAIR_WIDTH_M) || 0.9;
export const SNAP_DISTANCE_M = Number(process.env.SNAP_DISTANCE_M) || 500;

// Community verification thresholds
export const VERIFY_NET_CONFIRMATIONS = Number(process.env.VERIFY_NET_CONFIRMATIONS) || 2;
export const DISPUTE_MARGIN = Number(process.env.DISPUTE_MARGIN) || 2;

// Upload constraints
export const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB) || 5;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
