import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { User } from '../src/models/User.js';
import { Place } from '../src/models/Place.js';
import { Pathway } from '../src/models/Pathway.js';
import { Report } from '../src/models/Report.js';
import { Vote } from '../src/models/Vote.js';
import { clearGraphCache } from '../src/services/graphService.js';
import * as reportService from '../src/services/reportService.js';
import * as voteService from '../src/services/voteService.js';
import { runSeed } from '../scripts/seed.js';

let mongoServer;

describe('Verification lifecycle and idempotent seeding', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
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

  it('keeps pathway blocked when 1 of 2 verified reports is resolved, and reopens after the 2nd', async () => {
    const [reporter, v1, v2, admin] = await User.create([
      { name: 'Reporter One', email: 'r@mnnit.ac.in', passwordHash: 'hash', role: 'user' },
      { name: 'Voter One', email: 'v1@mnnit.ac.in', passwordHash: 'hash', role: 'user' },
      { name: 'Voter Two', email: 'v2@mnnit.ac.in', passwordHash: 'hash', role: 'user' },
      { name: 'Admin One', email: 'a@mnnit.ac.in', passwordHash: 'hash', role: 'admin' },
    ]);

    const [p1, p2] = await Place.create([
      {
        name: 'P1',
        code: 'P1',
        type: 'gate',
        location: { type: 'Point', coordinates: [81.86, 25.49] },
      },
      {
        name: 'P2',
        code: 'P2',
        type: 'building',
        location: { type: 'Point', coordinates: [81.861, 25.491] },
      },
    ]);

    const pathway = await Pathway.create({
      name: 'Test Walkway',
      from: p1._id,
      to: p2._id,
      lengthM: 80,
      geometry: {
        type: 'LineString',
        coordinates: [
          [81.86, 25.49],
          [81.861, 25.491],
        ],
      },
      status: 'open',
    });

    const repA = await reportService.createReport(
      reporter,
      {
        category: 'blocked_pathway',
        description: 'Fallen tree branch blocking the eastern half of walkway.',
        pathwayId: String(pathway._id),
        latitude: 25.4905,
        longitude: 81.8605,
      },
      null
    );

    const repB = await reportService.createReport(
      reporter,
      {
        category: 'broken_ramp',
        description: 'Ramp kerb collapsed near building entrance on same walkway.',
        pathwayId: String(pathway._id),
        latitude: 25.4908,
        longitude: 81.8608,
      },
      null
    );

    // Verify both reports via votes
    await voteService.castVote(v1._id, repA._id, 'confirm');
    await voteService.castVote(v2._id, repA._id, 'confirm');

    await voteService.castVote(v1._id, repB._id, 'confirm');
    await voteService.castVote(v2._id, repB._id, 'confirm');

    let updatedPathway = await Pathway.findById(pathway._id);
    expect(updatedPathway.status).toBe('blocked');
    expect(updatedPathway.activeBlockingReports).toHaveLength(2);

    // Resolve first report -> pathway MUST stay blocked
    await reportService.adminUpdateReportStatus(repA._id, admin, {
      status: 'resolved',
      adminNote: 'Tree removed',
    });
    updatedPathway = await Pathway.findById(pathway._id);
    expect(updatedPathway.status).toBe('blocked');
    expect(updatedPathway.activeBlockingReports).toHaveLength(1);

    // Resolve second report -> pathway now reopens
    await reportService.adminUpdateReportStatus(repB._id, admin, {
      status: 'resolved',
      adminNote: 'Ramp repaired',
    });
    updatedPathway = await Pathway.findById(pathway._id);
    expect(updatedPathway.status).toBe('open');
    expect(updatedPathway.activeBlockingReports).toHaveLength(0);
  });

  it('moves pending report to disputed when dispute margin reaches threshold without blocking pathway', async () => {
    const [reporter, v1, v2] = await User.create([
      { name: 'Reporter Two', email: 'r2@mnnit.ac.in', passwordHash: 'hash', role: 'user' },
      { name: 'Voter Three', email: 'v3@mnnit.ac.in', passwordHash: 'hash', role: 'user' },
      { name: 'Voter Four', email: 'v4@mnnit.ac.in', passwordHash: 'hash', role: 'user' },
    ]);

    const [p1, p2] = await Place.create([
      {
        name: 'P1',
        code: 'N1',
        type: 'gate',
        location: { type: 'Point', coordinates: [81.86, 25.49] },
      },
      {
        name: 'P2',
        code: 'N2',
        type: 'building',
        location: { type: 'Point', coordinates: [81.861, 25.491] },
      },
    ]);

    const pathway = await Pathway.create({
      name: 'Disputed Test Path',
      from: p1._id,
      to: p2._id,
      lengthM: 60,
      geometry: {
        type: 'LineString',
        coordinates: [
          [81.86, 25.49],
          [81.861, 25.491],
        ],
      },
      status: 'open',
    });

    const report = await reportService.createReport(
      reporter,
      {
        category: 'narrow_pathway',
        description: 'Temporary parked cart reported as narrowing pathway.',
        pathwayId: String(pathway._id),
        latitude: 25.4905,
        longitude: 81.8605,
      },
      null
    );

    await voteService.castVote(v1._id, report._id, 'dispute');
    const afterTwoDisputes = await voteService.castVote(v2._id, report._id, 'dispute');

    expect(afterTwoDisputes.status).toBe('disputed');
    const freshPathway = await Pathway.findById(pathway._id);
    expect(freshPathway.status).toBe('open');
  });

  it('runs seed script idempotently without duplicating records', async () => {
    await runSeed({ includeDemo: true });
    const firstCounts = {
      users: await User.countDocuments(),
      places: await Place.countDocuments(),
      pathways: await Pathway.countDocuments(),
      reports: await Report.countDocuments(),
    };

    await runSeed({ includeDemo: true });
    const secondCounts = {
      users: await User.countDocuments(),
      places: await Place.countDocuments(),
      pathways: await Pathway.countDocuments(),
      reports: await Report.countDocuments(),
    };

    expect(secondCounts).toEqual(firstCounts);
    expect(firstCounts.places).toBe(8);
    expect(firstCounts.pathways).toBe(9);
  });
});
