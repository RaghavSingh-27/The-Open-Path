import path from 'node:path';
import fs from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { Place } from '../src/models/Place.js';
import { Pathway } from '../src/models/Pathway.js';
import { Report } from '../src/models/Report.js';
import { Vote } from '../src/models/Vote.js';
import { buildGraphCache, clearGraphCache } from '../src/services/graphService.js';
import { env } from '../src/config/environment.js';

let mongoServer;
const app = createApp();

// Minimal valid 1x1 PNG buffer for image upload tests
const TINY_PNG_BUFFER = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

async function seedGraphFixture() {
  const [gate, adminBlock, lawn, library, hostel] = await Place.create([
    {
      name: 'Main Gate',
      code: 'GATE',
      type: 'gate',
      isDemoCoordinate: true,
      isSearchable: true,
      location: { type: 'Point', coordinates: [81.8622, 25.4907] },
      accessibility: { stepFreeEntrance: true },
    },
    {
      name: 'Admin Block',
      code: 'ADMIN',
      type: 'building',
      isDemoCoordinate: true,
      isSearchable: true,
      location: { type: 'Point', coordinates: [81.8635, 25.4918] },
      accessibility: { stepFreeEntrance: true, hasLift: true },
    },
    {
      name: 'Central Lawn',
      code: 'LAWN',
      type: 'junction',
      isDemoCoordinate: true,
      isSearchable: false,
      location: { type: 'Point', coordinates: [81.8641, 25.4925] },
      accessibility: { stepFreeEntrance: true },
    },
    {
      name: 'Central Library',
      code: 'LIB',
      type: 'building',
      isDemoCoordinate: true,
      isSearchable: true,
      location: { type: 'Point', coordinates: [81.8648, 25.4922] },
      accessibility: { stepFreeEntrance: true, hasLift: true },
    },
    {
      name: 'Hostel Zone',
      code: 'HSTL',
      type: 'hostel',
      isDemoCoordinate: true,
      isSearchable: true,
      location: { type: 'Point', coordinates: [81.8662, 25.4914] },
      accessibility: { stepFreeEntrance: false },
    },
  ]);

  const [boulevard, stairsPath, rampPath, lawnWalk, hostelWalk] = await Pathway.create([
    {
      name: 'Gate Boulevard',
      from: gate._id,
      to: adminBlock._id,
      bidirectional: true,
      lengthM: 175,
      hasStairs: false,
      hasRamp: true,
      slopePercent: 2.5,
      widthM: 2.8,
      status: 'open',
      geometry: {
        type: 'LineString',
        coordinates: [
          [81.8622, 25.4907],
          [81.8635, 25.4918],
        ],
      },
    },
    {
      name: 'Admin Shortcut Steps',
      from: adminBlock._id,
      to: library._id,
      bidirectional: true,
      lengthM: 135,
      hasStairs: true,
      stairCount: 12,
      hasRamp: false,
      slopePercent: 8,
      widthM: 1.6,
      status: 'open',
      geometry: {
        type: 'LineString',
        coordinates: [
          [81.8635, 25.4918],
          [81.8648, 25.4922],
        ],
      },
    },
    {
      name: 'Admin North Ramp',
      from: adminBlock._id,
      to: lawn._id,
      bidirectional: true,
      lengthM: 105,
      hasStairs: false,
      hasRamp: true,
      slopePercent: 4.2,
      widthM: 1.8,
      status: 'open',
      geometry: {
        type: 'LineString',
        coordinates: [
          [81.8635, 25.4918],
          [81.8641, 25.4925],
        ],
      },
    },
    {
      name: 'Lawn East Walk',
      from: lawn._id,
      to: library._id,
      bidirectional: true,
      lengthM: 85,
      hasStairs: false,
      hasRamp: true,
      slopePercent: 3.0,
      widthM: 2.2,
      status: 'open',
      geometry: {
        type: 'LineString',
        coordinates: [
          [81.8641, 25.4925],
          [81.8648, 25.4922],
        ],
      },
    },
    {
      name: 'Library Hostel Walkway',
      from: library._id,
      to: hostel._id,
      bidirectional: true,
      lengthM: 165,
      hasStairs: false,
      hasRamp: true,
      slopePercent: 4.5,
      widthM: 1.5,
      status: 'open',
      geometry: {
        type: 'LineString',
        coordinates: [
          [81.8648, 25.4922],
          [81.8662, 25.4914],
        ],
      },
    },
  ]);

  await buildGraphCache();
  return {
    places: { gate, adminBlock, lawn, library, hostel },
    pathways: { boulevard, stairsPath, rampPath, lawnWalk, hostelWalk },
  };
}

describe('PathAble API Integration Tests', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
    // Clean up any uploaded test files
    if (fs.existsSync(env.UPLOAD_DIR)) {
      for (const file of fs.readdirSync(env.UPLOAD_DIR)) {
        if (file !== '.gitkeep') {
          fs.unlinkSync(path.join(env.UPLOAD_DIR, file));
        }
      }
    }
  });

  beforeEach(async () => {
    clearGraphCache();
    await Promise.all([
      User.deleteMany({}),
      Place.deleteMany({}),
      Pathway.deleteMany({}),
      Report.deleteMany({}),
      Vote.deleteMany({}),
    ]);
  });

  it('handles health check, registration (ignoring submitted role), login, and profile updates', async () => {
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.success).toBe(true);

    // Attempt privilege escalation via role: 'admin' in register body
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Student One',
      email: 'student1@mnnit.ac.in',
      password: 'password123',
      role: 'admin',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.data.token).toBeTruthy();
    expect(regRes.body.data.user.role).toBe('user');
    expect(regRes.body.data.user.passwordHash).toBeUndefined();

    // Invalid password
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'student1@mnnit.ac.in',
      password: 'wrongpassword',
    });
    expect(badLogin.status).toBe(401);

    // Valid login
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'student1@mnnit.ac.in',
      password: 'password123',
    });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.data.token;

    // Protected route without token fails
    const unauthMe = await request(app).get('/api/users/me');
    expect(unauthMe.status).toBe(401);

    // Profile retrieval and update
    const meRes = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.email).toBe('student1@mnnit.ac.in');

    const updateRes = await request(app)
      .put('/api/users/me/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        profile: {
          wheelchair: true,
          avoidStairs: true,
          requireRamps: true,
          avoidSteep: true,
          maxSlopePercent: 4.5,
        },
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.profile.wheelchair).toBe(true);
    expect(updateRes.body.data.profile.maxSlopePercent).toBe(4.5);
  });

  it('retrieves places/pathways and calculates accessibility-aware routes + coordinate snapping', async () => {
    const { places } = await seedGraphFixture();

    const placesRes = await request(app).get('/api/places');
    expect(placesRes.status).toBe(200);
    expect(placesRes.body.data).toHaveLength(5);

    const pathwaysRes = await request(app).get('/api/pathways');
    expect(pathwaysRes.status).toBe(200);
    expect(pathwaysRes.body.data).toHaveLength(5);

    // Wheelchair route avoids Admin Shortcut Steps (135 m) and routes via Central Lawn (190 m)
    const routeRes = await request(app)
      .post('/api/route')
      .send({
        fromId: String(places.gate._id),
        toId: String(places.library._id),
        profile: {
          wheelchair: true,
          avoidStairs: true,
          requireRamps: true,
          avoidSteep: true,
          maxSlopePercent: 5,
        },
      });
    expect(routeRes.status).toBe(200);
    expect(routeRes.body.data.found).toBe(true);
    expect(routeRes.body.data.distanceM).toBe(365);
    expect(routeRes.body.data.baselineDistanceM).toBe(310);
    expect(routeRes.body.data.nodes).toEqual([
      String(places.gate._id),
      String(places.adminBlock._id),
      String(places.lawn._id),
      String(places.library._id),
    ]);

    // Snapping fromCoords near Main Gate
    const snapRes = await request(app)
      .post('/api/route')
      .send({
        fromCoords: [81.86225, 25.49075],
        toId: String(places.library._id),
        profile: { wheelchair: true, maxSlopePercent: 5 },
      });
    expect(snapRes.status).toBe(200);
    expect(snapRes.body.data.found).toBe(true);
  });

  it('executes full report -> pending -> vote -> verify -> block -> admin resolve -> reopen lifecycle with photo upload', async () => {
    const { places, pathways } = await seedGraphFixture();

    // Create 3 regular users and 1 admin
    const [u1, u2, u3] = await Promise.all([
      request(app).post('/api/auth/register').send({
        name: 'Reporter',
        email: 'rep@mnnit.ac.in',
        password: 'password123',
      }),
      request(app).post('/api/auth/register').send({
        name: 'Voter One',
        email: 'v1@mnnit.ac.in',
        password: 'password123',
      }),
      request(app).post('/api/auth/register').send({
        name: 'Voter Two',
        email: 'v2@mnnit.ac.in',
        password: 'password123',
      }),
    ]);

    const adminHash = await bcrypt.hash('adminPass123', 10);
    await User.create({
      name: 'Campus Admin',
      email: 'admin@mnnit.ac.in',
      passwordHash: adminHash,
      role: 'admin',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@mnnit.ac.in',
      password: 'adminPass123',
    });
    const adminToken = adminLogin.body.data.token;

    const repToken = u1.body.data.token;
    const v1Token = u2.body.data.token;
    const v2Token = u3.body.data.token;

    // 1. Submit report with PNG upload
    const createReportRes = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${repToken}`)
      .field('category', 'blocked_pathway')
      .field('description', 'Construction trench completely blocking the hostel walkway.')
      .field('pathwayId', String(pathways.hostelWalk._id))
      .field('placeId', String(places.hostel._id))
      .field('latitude', '25.4918')
      .field('longitude', '81.8655')
      .attach('photo', TINY_PNG_BUFFER, { filename: 'barrier.png', contentType: 'image/png' });

    expect(createReportRes.status).toBe(201);
    const reportId = createReportRes.body.data._id;
    expect(createReportRes.body.data.status).toBe('pending');
    expect(createReportRes.body.data.photoUrl).toMatch(/^\/uploads\/.+\.png$/);

    // 2. Pending report does NOT block routing
    const routeWhilePending = await request(app)
      .post('/api/route')
      .send({
        fromId: String(places.gate._id),
        toId: String(places.hostel._id),
        profile: { wheelchair: true, maxSlopePercent: 5 },
      });
    expect(routeWhilePending.status).toBe(200);
    expect(routeWhilePending.body.data.found).toBe(true);

    // 3. Self-vote forbidden & non-admin blocked from admin stats
    const selfVote = await request(app)
      .post(`/api/reports/${reportId}/vote`)
      .set('Authorization', `Bearer ${repToken}`)
      .send({ type: 'confirm' });
    expect(selfVote.status).toBe(403);

    const nonAdminStats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${repToken}`);
    expect(nonAdminStats.status).toBe(403);

    // 4. First confirm vote keeps pending; duplicate vote rejected
    const vote1 = await request(app)
      .post(`/api/reports/${reportId}/vote`)
      .set('Authorization', `Bearer ${v1Token}`)
      .send({ type: 'confirm' });
    expect(vote1.status).toBe(200);
    expect(vote1.body.data.status).toBe('pending');
    expect(vote1.body.data.confirmCount).toBe(1);
    expect(vote1.body.data.userVote).toBe('confirm');

    const dupVote = await request(app)
      .post(`/api/reports/${reportId}/vote`)
      .set('Authorization', `Bearer ${v1Token}`)
      .send({ type: 'confirm' });
    expect(dupVote.status).toBe(409);

    // 5. Second confirm vote reaches threshold -> verifies report & blocks pathway
    const vote2 = await request(app)
      .post(`/api/reports/${reportId}/vote`)
      .set('Authorization', `Bearer ${v2Token}`)
      .send({ type: 'confirm' });
    expect(vote2.status).toBe(200);
    expect(vote2.body.data.status).toBe('verified');
    expect(vote2.body.data.confirmCount).toBe(2);

    // 6. Routing now excludes the blocked pathway and explains why no route exists
    const routeWhileBlocked = await request(app)
      .post('/api/route')
      .send({
        fromId: String(places.gate._id),
        toId: String(places.hostel._id),
        profile: { wheelchair: true, maxSlopePercent: 5 },
      });
    expect(routeWhileBlocked.status).toBe(200);
    expect(routeWhileBlocked.body.data.found).toBe(false);
    expect(routeWhileBlocked.body.data.blockers).toHaveLength(1);
    expect(routeWhileBlocked.body.data.blockers[0].pathwayName).toBe('Library Hostel Walkway');

    // 7. Admin checks stats and resolves report -> pathway reopens -> route succeeds again
    const statsRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.summary.verifiedReports).toBe(1);
    expect(statsRes.body.data.summary.blockedPathways).toBe(1);
    expect(statsRes.body.data.hotspots[0].name).toBe('Library Hostel Walkway');

    const resolveRes = await request(app)
      .patch(`/api/admin/reports/${reportId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'resolved', adminNote: 'Trench filled and repaved.' });
    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.data.status).toBe('resolved');

    const routeAfterResolve = await request(app)
      .post('/api/route')
      .send({
        fromId: String(places.gate._id),
        toId: String(places.hostel._id),
        profile: { wheelchair: true, maxSlopePercent: 5 },
      });
    expect(routeAfterResolve.status).toBe(200);
    expect(routeAfterResolve.body.data.found).toBe(true);
  });

  it('rejects unsafe uploaded files with spoofed MIME headers', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Uploader',
      email: 'upload@mnnit.ac.in',
      password: 'password123',
    });
    const token = reg.body.data.token;

    const spoofedRes = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${token}`)
      .field('category', 'other')
      .field('description', 'Attempting to upload a non-image payload disguised as png.')
      .field('latitude', '25.4918')
      .field('longitude', '81.8655')
      .attach('photo', Buffer.from('not a real png file'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });

    expect(spoofedRes.status).toBe(400);
    expect(spoofedRes.body.error.code).toBe('INVALID_FILE_CONTENT');
  });

  it('allows admin CRUD for places and pathways and refreshes routing graph cache', async () => {
    const { places } = await seedGraphFixture();
    const adminHash = await bcrypt.hash('adminPass123', 10);
    await User.create({
      name: 'Campus Admin',
      email: 'admin@mnnit.ac.in',
      passwordHash: adminHash,
      role: 'admin',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@mnnit.ac.in',
      password: 'adminPass123',
    });
    const adminToken = adminLogin.body.data.token;

    const createPlaceRes = await request(app)
      .post('/api/admin/places')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'New Annex',
        code: 'ANX',
        type: 'building',
        isSearchable: true,
        location: { type: 'Point', coordinates: [81.867, 25.492] },
        accessibility: { stepFreeEntrance: true, hasLift: true, accessibleToilet: true, notes: '' },
      });
    expect(createPlaceRes.status).toBe(201);
    const annexId = createPlaceRes.body.data._id;

    // Create pathway without explicit geometry (auto-derived from place coordinates)
    const createPathRes = await request(app)
      .post('/api/admin/pathways')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Library to Annex Link',
        from: String(places.library._id),
        to: annexId,
        lengthM: 120,
        slopePercent: 2.0,
        widthM: 2.0,
        hasStairs: false,
        hasRamp: true,
        hasLift: false,
        bidirectional: true,
        surface: 'paved_concrete',
        status: 'open',
      });
    expect(createPathRes.status).toBe(201);
    expect(createPathRes.body.data.geometry.coordinates).toHaveLength(2);

    // Route should immediately include the newly added place & pathway
    const routeToAnnex = await request(app)
      .post('/api/route')
      .send({
        fromId: String(places.gate._id),
        toId: annexId,
        profile: { wheelchair: true, maxSlopePercent: 5 },
      });
    expect(routeToAnnex.status).toBe(200);
    expect(routeToAnnex.body.data.found).toBe(true);

    // Delete pathway then place
    const delPath = await request(app)
      .delete(`/api/admin/pathways/${createPathRes.body.data._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delPath.status).toBe(200);

    const delPlace = await request(app)
      .delete(`/api/admin/places/${annexId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delPlace.status).toBe(200);
  });
});
