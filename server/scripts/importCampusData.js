import fs from 'node:fs';
import path from 'node:path';
import { env } from '../src/config/environment.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { Place } from '../src/models/Place.js';
import { Pathway } from '../src/models/Pathway.js';
import { lineStringLengthMeters } from '../src/utils/haversine.js';

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return null;
}

async function importCampusData() {
  const placesPath = path.resolve(
    env.SERVER_ROOT,
    getArg('--places') || 'data/verified/places.json'
  );
  const pathwaysPath = path.resolve(
    env.SERVER_ROOT,
    getArg('--pathways') || 'data/verified/pathways.json'
  );

  if (!fs.existsSync(placesPath) || !fs.existsSync(pathwaysPath)) {
    throw new Error(
      `Verified survey files not found. Expected:\n  ${placesPath}\n  ${pathwaysPath}`
    );
  }

  const placesJson = JSON.parse(fs.readFileSync(placesPath, 'utf-8'));
  const pathwaysJson = JSON.parse(fs.readFileSync(pathwaysPath, 'utf-8'));
  const places = Array.isArray(placesJson) ? placesJson : placesJson.places || [];
  const pathways = Array.isArray(pathwaysJson) ? pathwaysJson : pathwaysJson.pathways || [];

  await connectDatabase(env.MONGO_URI);

  const codeToPlace = new Map();
  for (const item of places) {
    const place = await Place.findOneAndUpdate(
      { code: String(item.code).toUpperCase() },
      {
        $set: {
          name: item.name,
          description: item.description || '',
          type: item.type || 'building',
          isDemoCoordinate: false,
          isVerifiedSurvey: true,
          isSearchable: item.isSearchable !== false,
          location: item.location,
          accessibility: item.accessibility || {},
        },
      },
      { upsert: true, new: true }
    );
    codeToPlace.set(place.code, place);
  }

  let pathwayCount = 0;
  for (const item of pathways) {
    const fromPlace = codeToPlace.get(String(item.fromCode).toUpperCase());
    const toPlace = codeToPlace.get(String(item.toCode).toUpperCase());
    if (!fromPlace || !toPlace) {
      throw new Error(`Unknown place code in pathway "${item.name}": ${item.fromCode} -> ${item.toCode}`);
    }

    const geometry = item.geometry || {
      type: 'LineString',
      coordinates: [fromPlace.location.coordinates, toPlace.location.coordinates],
    };
    const lengthM = item.lengthM || lineStringLengthMeters(geometry.coordinates);

    await Pathway.findOneAndUpdate(
      { name: item.name, from: fromPlace._id, to: toPlace._id },
      {
        $set: {
          bidirectional: item.bidirectional !== false,
          lengthM,
          geometry,
          hasStairs: Boolean(item.hasStairs),
          stairCount: item.stairCount || 0,
          hasRamp: Boolean(item.hasRamp),
          hasLift: Boolean(item.hasLift),
          slopePercent: item.slopePercent ?? 0,
          widthM: item.widthM ?? 1.8,
          surface: item.surface || 'paved_concrete',
          type: item.type || 'walkway',
          status: item.status || 'open',
          isDemoData: false,
        },
      },
      { upsert: true, new: true }
    );
    pathwayCount += 1;
  }

  console.log(`Imported ${codeToPlace.size} verified places and ${pathwayCount} verified pathways.`);
  await disconnectDatabase();
}

importCampusData().catch(async (err) => {
  console.error('Campus data import failed:', err.message);
  await disconnectDatabase();
  process.exit(1);
});
