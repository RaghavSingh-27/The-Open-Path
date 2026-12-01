import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { env } from '../src/config/environment.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { DEFAULT_ACCESSIBILITY_PROFILE } from '../src/config/constants.js';
import { User } from '../src/models/User.js';
import { Place } from '../src/models/Place.js';
import { Pathway } from '../src/models/Pathway.js';
import { Report } from '../src/models/Report.js';
import { lineStringLengthMeters } from '../src/utils/haversine.js';

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

async function seedAdminFromEnv({ allowDevFallback = false } = {}) {
  const email = (process.env.ADMIN_EMAIL || (allowDevFallback ? 'admin@mnnit.ac.in' : '')).trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || (allowDevFallback ? 'admin123' : '');
  const name = process.env.ADMIN_NAME || 'Campus Admin';

  if (!email || !password) {
    console.log('Skipping admin bootstrap: ADMIN_EMAIL and ADMIN_PASSWORD not configured.');
    return null;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await User.findOneAndUpdate(
    { email },
    {
      $setOnInsert: {
        name,
        email,
        passwordHash,
        role: 'admin',
        profile: { ...DEFAULT_ACCESSIBILITY_PROFILE },
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Admin account ready: ${admin.email}`);
  return admin;
}

export async function runSeed({ includeDemo = false } = {}) {
  const isDemoMode = includeDemo || env.NODE_ENV !== 'production';
  const admin = await seedAdminFromEnv({ allowDevFallback: isDemoMode });

  if (!isDemoMode) {
    console.log('Production seed completed (admin bootstrap only; demo data skipped).');
    return;
  }

  const demoUserPasswordHash = await bcrypt.hash('password123', 12);
  const demoStudent = await User.findOneAndUpdate(
    { email: 'student@mnnit.ac.in' },
    {
      $setOnInsert: {
        name: 'Demo Student',
        email: 'student@mnnit.ac.in',
        passwordHash: demoUserPasswordHash,
        role: 'user',
        profile: {
          wheelchair: true,
          avoidStairs: true,
          requireRamps: true,
          avoidSteep: true,
          maxSlopePercent: 5,
        },
      },
    },
    { upsert: true, new: true }
  );

  const demoDir = path.join(env.SERVER_ROOT, 'data', 'demo');
  const placesData = readJson(path.join(demoDir, 'places.demo.json')).places;
  const pathwaysData = readJson(path.join(demoDir, 'pathways.demo.json')).pathways;
  const reportsData = readJson(path.join(demoDir, 'reports.demo.json')).reports;

  const codeToPlace = new Map();
  for (const placeItem of placesData) {
    const place = await Place.findOneAndUpdate(
      { code: placeItem.code.toUpperCase() },
      {
        $set: {
          name: placeItem.name,
          description: placeItem.description || '',
          type: placeItem.type,
          isDemoCoordinate: true,
          isVerifiedSurvey: false,
          isSearchable: placeItem.isSearchable !== false,
          location: placeItem.location,
          accessibility: placeItem.accessibility,
        },
      },
      { upsert: true, new: true }
    );
    codeToPlace.set(place.code, place);
  }
  console.log(`Upserted ${codeToPlace.size} demonstration places.`);

  const nameToPathway = new Map();
  for (const pathItem of pathwaysData) {
    const fromPlace = codeToPlace.get(pathItem.fromCode);
    const toPlace = codeToPlace.get(pathItem.toCode);
    if (!fromPlace || !toPlace) {
      throw new Error(`Invalid demo pathway endpoints: ${pathItem.fromCode} -> ${pathItem.toCode}`);
    }

    const computedLength =
      pathItem.lengthM || lineStringLengthMeters(pathItem.geometry?.coordinates || []);

    const pathway = await Pathway.findOneAndUpdate(
      { name: pathItem.name, from: fromPlace._id, to: toPlace._id },
      {
        $set: {
          bidirectional: pathItem.bidirectional !== false,
          lengthM: computedLength,
          geometry: pathItem.geometry,
          hasStairs: Boolean(pathItem.hasStairs),
          stairCount: pathItem.stairCount || 0,
          hasRamp: Boolean(pathItem.hasRamp),
          hasLift: Boolean(pathItem.hasLift),
          slopePercent: pathItem.slopePercent ?? 0,
          widthM: pathItem.widthM ?? 1.8,
          surface: pathItem.surface || 'paved_concrete',
          type: pathItem.type || 'walkway',
          status: pathItem.status || 'open',
          isDemoData: true,
        },
      },
      { upsert: true, new: true }
    );
    nameToPathway.set(pathway.name, pathway);
  }
  console.log(`Upserted ${nameToPathway.size} demonstration pathways.`);

  let createdReports = 0;
  for (const repItem of reportsData) {
    const pathway = nameToPathway.get(repItem.pathwayName);
    const place = repItem.placeCode ? codeToPlace.get(repItem.placeCode) : null;

    const existing = await Report.findOne({
      description: repItem.description,
      isDemoData: true,
    });

    const report =
      existing ||
      (await Report.create({
        reporter: demoStudent._id,
        pathwayId: pathway?._id || null,
        pathwayName: pathway?.name || repItem.pathwayName || null,
        placeId: place?._id || null,
        placeName: place?.name || null,
        location: repItem.location,
        category: repItem.category,
        description: repItem.description,
        status: repItem.status,
        confirmCount: repItem.confirmCount ?? 0,
        disputeCount: repItem.disputeCount ?? 0,
        adminNote: repItem.adminNote || '',
        resolvedBy: repItem.status === 'resolved' ? admin?._id || null : null,
        resolvedAt: repItem.status === 'resolved' ? new Date() : null,
        timeline: [
          {
            action: 'Demo report seeded',
            actor: 'Seed Script',
            timestamp: new Date(),
            note: `Seeded with status "${repItem.status}" for pilot demonstration.`,
          },
        ],
        isDemoData: true,
      }));

    if (!existing) createdReports += 1;

    if (repItem.blocksPathway && pathway) {
      await Pathway.updateOne(
        { _id: pathway._id },
        {
          $addToSet: { activeBlockingReports: report._id },
          $set: { status: 'blocked' },
        }
      );
    }
  }
  console.log(`Seeded ${createdReports} new demonstration reports (existing preserved).`);
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const includeDemo = process.argv.includes('--demo');
  connectDatabase(env.MONGO_URI)
    .then(() => runSeed({ includeDemo }))
    .then(() => disconnectDatabase())
    .then(() => {
      console.log('Database seed complete.');
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await disconnectDatabase();
      process.exit(1);
    });
}
