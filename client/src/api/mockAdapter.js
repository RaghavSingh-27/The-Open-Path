import placesSeed from '../mock/places.json';
import pathwaysSeed from '../mock/pathways.json';
import reportsSeed from '../mock/reports.json';
import routeSeed from '../mock/route.json';
import { DEFAULT_ACCESSIBILITY_PROFILE, getCategoryLabel } from '../utils/formatters';

const clone = (value) => JSON.parse(JSON.stringify(value));

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

const mockUsers = [
  {
    _id: 'user-demo-1',
    name: 'Demo Student',
    email: 'student@mnnit.ac.in',
    password: 'password123',
    role: 'user',
    profile: {
      wheelchair: true,
      avoidStairs: true,
      requireRamps: true,
      avoidSteep: true,
      maxSlopePercent: 5,
    },
    createdAt: '2026-11-01T08:00:00.000Z',
  },
  {
    _id: 'user-demo-admin',
    name: 'Campus Admin',
    email: 'admin@mnnit.ac.in',
    password: 'admin123',
    role: 'admin',
    profile: { ...DEFAULT_ACCESSIBILITY_PROFILE },
    createdAt: '2026-10-15T08:00:00.000Z',
  },
];

let placesStore = clone(placesSeed.places);
let pathwaysStore = clone(pathwaysSeed.pathways);
let reportsStore = clone(reportsSeed.reports);
let activeMockUserId = null;

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safe } = user;
  return clone(safe);
}

function makeMockError(status, code, message) {
  const err = new Error(message);
  err.status = status;
  err.code = code;
  err.isNormalizedApiError = true;
  return err;
}

function getCurrentUserFromToken(token) {
  if (activeMockUserId) {
    const found = mockUsers.find((u) => u._id === activeMockUserId);
    if (found) return found;
  }
  if (token && token.startsWith('mock-jwt:')) {
    const userId = token.split(':')[1];
    return mockUsers.find((u) => u._id === userId) || null;
  }
  return null;
}

export const mockApi = {
  async login({ email, password }) {
    await delay();
    const user = mockUsers.find(
      (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password
    );
    if (!user) {
      throw makeMockError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }
    activeMockUserId = user._id;
    return {
      token: `mock-jwt:${user._id}:${user.role}`,
      user: sanitizeUser(user),
    };
  },

  async register({ name, email, password }) {
    await delay();
    const exists = mockUsers.some(
      (u) => u.email.toLowerCase() === String(email).trim().toLowerCase()
    );
    if (exists) {
      throw makeMockError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
    }
    const newUser = {
      _id: `user-${Date.now()}`,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      password,
      role: 'user',
      profile: { ...DEFAULT_ACCESSIBILITY_PROFILE },
      createdAt: new Date().toISOString(),
    };
    mockUsers.push(newUser);
    activeMockUserId = newUser._id;
    return {
      token: `mock-jwt:${newUser._id}:user`,
      user: sanitizeUser(newUser),
    };
  },

  async getMe(token) {
    await delay(140);
    const user = getCurrentUserFromToken(token);
    if (!user) {
      throw makeMockError(401, 'UNAUTHORIZED', 'Please sign in to continue.');
    }
    return sanitizeUser(user);
  },

  async updateProfile(profileData, token) {
    await delay();
    const user = getCurrentUserFromToken(token);
    if (!user) {
      throw makeMockError(401, 'UNAUTHORIZED', 'Please sign in to update your profile.');
    }
    user.profile = {
      ...user.profile,
      ...profileData,
      maxSlopePercent: Number(profileData.maxSlopePercent ?? user.profile.maxSlopePercent),
    };
    return sanitizeUser(user);
  },

  async getPlaces() {
    await delay(150);
    return clone(placesStore);
  },

  async createPlace(payload) {
    await delay();
    const created = {
      _id: `place-${Date.now()}`,
      name: payload.name,
      code: payload.code.toUpperCase(),
      type: payload.type,
      isDemoCoordinate: true,
      isSearchable: Boolean(payload.isSearchable),
      location: {
        type: 'Point',
        coordinates: [Number(payload.longitude), Number(payload.latitude)],
      },
      accessibility: {
        stepFreeEntrance: Boolean(payload.stepFreeEntrance),
        hasLift: Boolean(payload.hasLift),
        accessibleToilet: Boolean(payload.accessibleToilet),
        notes: payload.notes || '',
      },
    };
    placesStore = [created, ...placesStore];
    return clone(created);
  },

  async updatePlace(id, payload) {
    await delay();
    const idx = placesStore.findIndex((p) => p._id === id);
    if (idx === -1) throw makeMockError(404, 'NOT_FOUND', 'Place not found.');
    const existing = placesStore[idx];
    const updated = {
      ...existing,
      name: payload.name ?? existing.name,
      code: payload.code ? payload.code.toUpperCase() : existing.code,
      type: payload.type ?? existing.type,
      isSearchable:
        payload.isSearchable !== undefined ? Boolean(payload.isSearchable) : existing.isSearchable,
      location:
        payload.latitude !== undefined && payload.longitude !== undefined
          ? { type: 'Point', coordinates: [Number(payload.longitude), Number(payload.latitude)] }
          : existing.location,
      accessibility: {
        ...existing.accessibility,
        stepFreeEntrance:
          payload.stepFreeEntrance !== undefined
            ? Boolean(payload.stepFreeEntrance)
            : existing.accessibility.stepFreeEntrance,
        hasLift:
          payload.hasLift !== undefined ? Boolean(payload.hasLift) : existing.accessibility.hasLift,
        accessibleToilet:
          payload.accessibleToilet !== undefined
            ? Boolean(payload.accessibleToilet)
            : existing.accessibility.accessibleToilet,
        notes: payload.notes !== undefined ? payload.notes : existing.accessibility.notes,
      },
    };
    placesStore[idx] = updated;
    return clone(updated);
  },

  async deletePlace(id) {
    await delay();
    placesStore = placesStore.filter((p) => p._id !== id);
    return { deleted: true, id };
  },

  async getPathways() {
    await delay(150);
    return clone(pathwaysStore);
  },

  async createPathway(payload) {
    await delay();
    const fromPlace = placesStore.find((p) => p._id === payload.from);
    const toPlace = placesStore.find((p) => p._id === payload.to);
    const coords =
      fromPlace && toPlace
        ? [fromPlace.location.coordinates, toPlace.location.coordinates]
        : [
            [81.8622, 25.4907],
            [81.8635, 25.4918],
          ];
    const created = {
      _id: `path-${Date.now()}`,
      name: payload.name,
      from: payload.from,
      to: payload.to,
      bidirectional: Boolean(payload.bidirectional),
      lengthM: Number(payload.lengthM),
      hasStairs: Boolean(payload.hasStairs),
      stairCount: payload.hasStairs ? 10 : 0,
      hasRamp: Boolean(payload.hasRamp),
      hasLift: Boolean(payload.hasLift),
      slopePercent: Number(payload.slopePercent),
      widthM: Number(payload.widthM),
      surface: payload.surface,
      type: payload.hasStairs ? 'steps' : payload.hasRamp ? 'ramp' : 'walkway',
      status: payload.status || 'open',
      activeBlockingReports: [],
      geometry: {
        type: 'LineString',
        coordinates: coords,
      },
    };
    pathwaysStore = [created, ...pathwaysStore];
    return clone(created);
  },

  async updatePathway(id, payload) {
    await delay();
    const idx = pathwaysStore.findIndex((p) => p._id === id);
    if (idx === -1) throw makeMockError(404, 'NOT_FOUND', 'Pathway not found.');
    const existing = pathwaysStore[idx];
    const updated = {
      ...existing,
      ...payload,
      lengthM: payload.lengthM !== undefined ? Number(payload.lengthM) : existing.lengthM,
      slopePercent:
        payload.slopePercent !== undefined ? Number(payload.slopePercent) : existing.slopePercent,
      widthM: payload.widthM !== undefined ? Number(payload.widthM) : existing.widthM,
    };
    pathwaysStore[idx] = updated;
    return clone(updated);
  },

  async deletePathway(id) {
    await delay();
    pathwaysStore = pathwaysStore.filter((p) => p._id !== id);
    return { deleted: true, id };
  },

  async findRoute({ fromId, toId, profile }) {
    await delay(320);
    if (!fromId || !toId) {
      throw makeMockError(400, 'INVALID_ROUTE_QUERY', 'Select both a starting location and destination.');
    }
    if (fromId === toId) {
      throw makeMockError(400, 'SAME_ORIGIN_DESTINATION', 'Starting location and destination must differ.');
    }

    const fromPlace = placesStore.find((p) => p._id === fromId);
    const toPlace = placesStore.find((p) => p._id === toId);

    // Demo scenario: Hostel approach shows CASE B when blocked pathway exists
    const hostelPath = pathwaysStore.find((p) => p._id === 'path-library-hostel');
    if (
      (toId === 'place-hostel-zone' || fromId === 'place-hostel-zone') &&
      hostelPath?.status === 'blocked'
    ) {
      return clone(routeSeed.notFoundExample);
    }

    if (fromId === 'place-main-gate' && toId === 'place-central-library') {
      return clone(routeSeed.foundExample);
    }

    // Generic demo route preview between any other two mock places
    const startCoords = fromPlace?.location?.coordinates || [81.8622, 25.4907];
    const endCoords = toPlace?.location?.coordinates || [81.8648, 25.4922];
    const junction = placesStore.find((p) => p._id === 'place-junction-lawn')?.location?.coordinates || [
      (startCoords[0] + endCoords[0]) / 2,
      (startCoords[1] + endCoords[1]) / 2,
    ];

    const needsAccessible =
      profile?.wheelchair || profile?.avoidStairs || profile?.requireRamps || profile?.avoidSteep;

    return {
      found: true,
      isMockData: true,
      nodes: [fromId, 'place-junction-lawn', toId],
      edges: ['demo-seg-1', 'demo-seg-2'],
      geometry: [startCoords, junction, endCoords],
      distanceM: needsAccessible ? 285 : 240,
      baselineDistanceM: 240,
      steps: [
        `Start at ${fromPlace?.name || 'selected origin'} and follow the demonstration accessible corridor toward Central Lawn Junction.`,
        `Continue along the barrier-free walkway (max slope <= ${profile?.maxSlopePercent ?? 5}%) to ${toPlace?.name || 'destination'}.`,
      ],
      explanation: needsAccessible
        ? `Demonstration mock route generated for your accessibility preferences (max slope ${profile?.maxSlopePercent ?? 5}%). Connect the backend routing engine for live Dijkstra pathfinding.`
        : 'Demonstration shortest path preview (no mobility filters active).',
    };
  },

  async getReports(params = {}, token) {
    await delay(180);
    const currentUser = getCurrentUserFromToken(token);
    let results = clone(reportsStore);

    if (params.status && params.status !== 'all') {
      results = results.filter((r) => r.status === params.status);
    }
    if (params.category && params.category !== 'all') {
      results = results.filter((r) => r.category === params.category);
    }
    if (params.mine && currentUser) {
      results = results.filter((r) => r.reporter?._id === currentUser._id);
    }
    if (params.search) {
      const q = String(params.search).toLowerCase();
      results = results.filter(
        (r) =>
          r.description.toLowerCase().includes(q) ||
          (r.pathwayName || '').toLowerCase().includes(q) ||
          (r.placeName || '').toLowerCase().includes(q) ||
          getCategoryLabel(r.category).toLowerCase().includes(q)
      );
    }

    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return results;
  },

  async getReportById(id) {
    await delay(140);
    const found = reportsStore.find((r) => r._id === id);
    if (!found) {
      throw makeMockError(404, 'REPORT_NOT_FOUND', 'Report could not be found.');
    }
    return clone(found);
  },

  async createReport(formData, token) {
    await delay(300);
    const currentUser = getCurrentUserFromToken(token);
    if (!currentUser) {
      throw makeMockError(401, 'UNAUTHORIZED', 'Please sign in to submit a report.');
    }

    const category = formData.get('category');
    const description = formData.get('description');
    const pathwayId = formData.get('pathwayId') || null;
    const placeId = formData.get('placeId') || null;
    const latitude = Number(formData.get('latitude'));
    const longitude = Number(formData.get('longitude'));
    const photo = formData.get('photo');

    const pathway = pathwaysStore.find((p) => p._id === pathwayId);
    const place = placesStore.find((p) => p._id === placeId);
    const photoUrl = photo instanceof File && photo.size > 0 ? URL.createObjectURL(photo) : null;

    const created = {
      _id: `rep-${Date.now()}`,
      category,
      description,
      pathwayId,
      pathwayName: pathway?.name || 'Campus Pathway Segment',
      placeId,
      placeName: place?.name || null,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude],
      },
      photoUrl,
      status: 'pending',
      confirmCount: 0,
      disputeCount: 0,
      userVote: null,
      reporter: {
        _id: currentUser._id,
        name: currentUser.name,
      },
      adminNote: '',
      createdAt: new Date().toISOString(),
      resolvedAt: null,
      timeline: [
        {
          action: 'Report submitted',
          actor: currentUser.name,
          timestamp: new Date().toISOString(),
          note: 'Saved with pending status. Does not alter routing until verified.',
        },
      ],
    };

    reportsStore = [created, ...reportsStore];
    return clone(created);
  },

  async voteReport(id, type, token) {
    await delay(200);
    const currentUser = getCurrentUserFromToken(token);
    if (!currentUser) {
      throw makeMockError(401, 'UNAUTHORIZED', 'Sign in to confirm or dispute reports.');
    }
    const idx = reportsStore.findIndex((r) => r._id === id);
    if (idx === -1) {
      throw makeMockError(404, 'REPORT_NOT_FOUND', 'Report not found.');
    }

    const report = reportsStore[idx];
    if (report.reporter?._id === currentUser._id) {
      throw makeMockError(403, 'SELF_VOTE_FORBIDDEN', 'You cannot vote on your own report.');
    }
    if (report.userVote === type) {
      throw makeMockError(409, 'DUPLICATE_VOTE', `You have already ${type}ed this report.`);
    }

    if (report.userVote === 'confirm') report.confirmCount = Math.max(0, report.confirmCount - 1);
    if (report.userVote === 'dispute') report.disputeCount = Math.max(0, report.disputeCount - 1);

    if (type === 'confirm') report.confirmCount += 1;
    if (type === 'dispute') report.disputeCount += 1;
    report.userVote = type;

    if (report.status === 'pending' || report.status === 'disputed') {
      if (report.confirmCount - report.disputeCount >= 2) {
        report.status = 'verified';
        report.timeline.push({
          action: 'Verified via community threshold (Demo)',
          actor: 'Mock Lifecycle',
          timestamp: new Date().toISOString(),
          note: 'Associated pathway updated in demo state.',
        });
        if (report.pathwayId) {
          const pIdx = pathwaysStore.findIndex((p) => p._id === report.pathwayId);
          if (pIdx !== -1) pathwaysStore[pIdx].status = 'blocked';
        }
      } else if (report.disputeCount - report.confirmCount >= 2) {
        report.status = 'disputed';
      }
    }

    return clone(report);
  },

  async adminUpdateReportStatus(id, { status, adminNote }, token) {
    await delay(220);
    const currentUser = getCurrentUserFromToken(token);
    if (!currentUser || currentUser.role !== 'admin') {
      throw makeMockError(403, 'FORBIDDEN', 'Admin access required.');
    }
    const idx = reportsStore.findIndex((r) => r._id === id);
    if (idx === -1) {
      throw makeMockError(404, 'REPORT_NOT_FOUND', 'Report not found.');
    }
    const report = reportsStore[idx];
    report.status = status;
    if (adminNote !== undefined) report.adminNote = adminNote;
    if (status === 'resolved') {
      report.resolvedAt = new Date().toISOString();
    }
    report.timeline.push({
      action: `Marked ${status} by administrator`,
      actor: currentUser.name,
      timestamp: new Date().toISOString(),
      note: adminNote || `Status updated to ${status}.`,
    });

    if (report.pathwayId) {
      const pIdx = pathwaysStore.findIndex((p) => p._id === report.pathwayId);
      if (pIdx !== -1) {
        if (status === 'verified') {
          pathwaysStore[pIdx].status = 'blocked';
        } else if (status === 'resolved' || status === 'rejected') {
          const otherBlocking = reportsStore.some(
            (r) => r._id !== id && r.pathwayId === report.pathwayId && r.status === 'verified'
          );
          if (!otherBlocking) {
            pathwaysStore[pIdx].status = 'open';
          }
        }
      }
    }

    return clone(report);
  },

  async getAdminStats(token) {
    await delay(180);
    const currentUser = getCurrentUserFromToken(token);
    if (!currentUser || currentUser.role !== 'admin') {
      throw makeMockError(403, 'FORBIDDEN', 'Administrator access required.');
    }

    const statusCounts = {
      pending: 0,
      verified: 0,
      disputed: 0,
      resolved: 0,
      rejected: 0,
    };
    const categoryMap = new Map();
    const hotspotMap = new Map();
    let resolutionHoursTotal = 0;
    let resolvedWithDuration = 0;

    for (const report of reportsStore) {
      if (statusCounts[report.status] !== undefined) {
        statusCounts[report.status] += 1;
      }
      categoryMap.set(report.category, (categoryMap.get(report.category) || 0) + 1);
      const locKey = report.pathwayName || report.placeName || 'Unassigned location';
      const entry = hotspotMap.get(locKey) || {
        name: locKey,
        reportCount: 0,
        activeVerifiedCount: 0,
        status:
          pathwaysStore.find((p) => p._id === report.pathwayId)?.status || 'open',
      };
      entry.reportCount += 1;
      if (report.status === 'verified') entry.activeVerifiedCount += 1;
      hotspotMap.set(locKey, entry);

      if (report.resolvedAt && report.createdAt) {
        const hrs = (new Date(report.resolvedAt) - new Date(report.createdAt)) / (1000 * 60 * 60);
        if (hrs >= 0) {
          resolutionHoursTotal += hrs;
          resolvedWithDuration += 1;
        }
      }
    }

    const openPathways = pathwaysStore.filter((p) => p.status === 'open').length;
    const blockedPathways = pathwaysStore.filter((p) => p.status === 'blocked').length;
    const underRepairPathways = pathwaysStore.filter((p) => p.status === 'under_repair').length;

    return {
      isMockData: true,
      summary: {
        totalReports: reportsStore.length,
        pendingReports: statusCounts.pending,
        verifiedReports: statusCounts.verified,
        disputedReports: statusCounts.disputed,
        resolvedReports: statusCounts.resolved,
        rejectedReports: statusCounts.rejected,
        averageResolutionHours:
          resolvedWithDuration > 0
            ? Number((resolutionHoursTotal / resolvedWithDuration).toFixed(1))
            : 0,
        totalPathways: pathwaysStore.length,
        openPathways,
        blockedPathways,
        underRepairPathways,
        totalPlaces: placesStore.length,
      },
      categoryBreakdown: Array.from(categoryMap.entries()).map(([category, count]) => ({
        category,
        label: getCategoryLabel(category),
        count,
      })),
      statusDistribution: Object.entries(statusCounts).map(([status, count]) => ({
        status,
        label: status.charAt(0).toUpperCase() + status.slice(1),
        count,
      })),
      hotspots: Array.from(hotspotMap.values()).sort((a, b) => b.reportCount - a.reportCount),
    };
  },
};
