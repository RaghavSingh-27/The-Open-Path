export const DEFAULT_ACCESSIBILITY_PROFILE = {
  wheelchair: false,
  avoidStairs: false,
  requireRamps: false,
  avoidSteep: true,
  maxSlopePercent: 5,
};

export const REPORT_CATEGORIES = [
  { value: 'broken_ramp', label: 'Broken Ramp' },
  { value: 'stairs', label: 'Stairs or Steps' },
  { value: 'narrow_pathway', label: 'Narrow Pathway' },
  { value: 'blocked_pathway', label: 'Blocked Pathway' },
  { value: 'uneven_surface', label: 'Uneven Surface' },
  { value: 'other', label: 'Other Accessibility Barrier' },
];

export const REPORT_STATUS_META = {
  pending: {
    label: 'Pending Review',
    shortLabel: 'Pending',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    iconName: 'Clock',
    description: 'Awaiting community confirmations or admin review. Does not block routes yet.',
  },
  verified: {
    label: 'Verified Barrier',
    shortLabel: 'Verified',
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
    dotClass: 'bg-red-600',
    iconName: 'ShieldAlert',
    description: 'Confirmed barrier. Associated pathway is marked blocked in routing.',
  },
  disputed: {
    label: 'Disputed',
    shortLabel: 'Disputed',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    dotClass: 'bg-orange-500',
    iconName: 'AlertTriangle',
    description: 'Community members reported conflicting observations.',
  },
  resolved: {
    label: 'Resolved',
    shortLabel: 'Resolved',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-600',
    iconName: 'CheckCircle2',
    description: 'Barrier repaired or cleared.',
  },
  rejected: {
    label: 'Rejected',
    shortLabel: 'Rejected',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    dotClass: 'bg-slate-500',
    iconName: 'XCircle',
    description: 'Closed by administrator as invalid or duplicate.',
  },
};

export const PATHWAY_STATUS_META = {
  open: {
    label: 'Open Pathway',
    shortLabel: 'Open',
    color: '#16a34a',
    dashArray: undefined,
    weight: 5,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    lineDescription: 'Solid green line',
  },
  blocked: {
    label: 'Blocked Pathway',
    shortLabel: 'Blocked',
    color: '#dc2626',
    dashArray: '8 8',
    weight: 5,
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
    lineDescription: 'Dashed red line',
  },
  under_repair: {
    label: 'Under Repair',
    shortLabel: 'Under Repair',
    color: '#d97706',
    dashArray: '4 6',
    weight: 5,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    lineDescription: 'Dotted amber line',
  },
};

export const PLACE_TYPE_LABELS = {
  building: 'Academic / Admin Building',
  entrance: 'Accessible Entrance',
  lift: 'Elevator / Lift',
  junction: 'Pathway Junction',
  gate: 'Campus Gate',
  hostel: 'Hostel',
  facility: 'Campus Facility',
};

/**
 * Format distance in metres or kilometres.
 * @param {number | undefined | null} meters
 * @returns {string}
 */
export function formatDistance(meters) {
  if (typeof meters !== 'number' || Number.isNaN(meters)) {
    return '—';
  }
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

/**
 * Format an ISO date string nicely.
 * @param {string | Date | undefined} dateInput
 * @returns {string}
 */
export function formatDate(dateInput) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Format an ISO date string with time.
 * @param {string | Date | undefined} dateInput
 * @returns {string}
 */
export function formatDateTime(dateInput) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Get readable label for a report category key.
 * @param {string} category
 * @returns {string}
 */
export function getCategoryLabel(category) {
  const match = REPORT_CATEGORIES.find((item) => item.value === category);
  return match ? match.label : category || 'Other';
}

/**
 * Summarize selected accessibility profile into readable badges.
 * @param {object} profile
 * @returns {string[]}
 */
export function summarizeProfile(profile = {}) {
  const active = [];
  if (profile.wheelchair) active.push('Wheelchair user');
  if (profile.avoidStairs) active.push('Avoid stairs');
  if (profile.requireRamps) active.push('Require ramps');
  if (profile.avoidSteep) active.push(`Max slope ${profile.maxSlopePercent ?? 5}%`);
  if (active.length === 0) active.push('No mobility restrictions');
  return active;
}
