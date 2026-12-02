# PathAble MongoDB Database Schema

PathAble uses five Mongoose collections in MongoDB.

---

## 1. `users` (`server/src/models/User.js`)

| Field | Type | Constraints / Notes |
|---|---|---|
| `name` | String | Required, 2–80 chars |
| `email` | String | Required, unique index, lowercase |
| `passwordHash` | String | Required, `select: false` (bcrypt hash) |
| `role` | String | `'user' \| 'admin'`, default `'user'` |
| `profile.wheelchair` | Boolean | Default `false` |
| `profile.avoidStairs` | Boolean | Default `false` |
| `profile.requireRamps` | Boolean | Default `false` |
| `profile.avoidSteep` | Boolean | Default `true` |
| `profile.maxSlopePercent` | Number | `1..15`, default `5` |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose timestamps |

---

## 2. `places` (`server/src/models/Place.js`)

Campus graph nodes (buildings, entrances, lifts, gates, junctions, hostels, facilities).

| Field | Type | Constraints / Notes |
|---|---|---|
| `name` | String | Required |
| `description` | String | Optional |
| `code` | String | Required, unique uppercase code |
| `type` | String | `building \| entrance \| lift \| junction \| gate \| hostel \| facility` |
| `isDemoCoordinate` | Boolean | `true` for demonstration seed data; `false` for verified surveys |
| `isVerifiedSurvey` | Boolean | `true` only for verified survey imports |
| `isSearchable` | Boolean | `false` hides pure graph junctions from search dropdowns |
| `location` | GeoJSON Point | `{ type: 'Point', coordinates: [lng, lat] }`, `2dsphere` index |
| `accessibility` | Object | `{ stepFreeEntrance, hasLift, accessibleToilet, doorWidthCm, notes }` |

---

## 3. `pathways` (`server/src/models/Pathway.js`)

Directed/bidirectional campus graph edges.

| Field | Type | Constraints / Notes |
|---|---|---|
| `name` | String | Required |
| `from` | ObjectId (`Place`) | Required, indexed |
| `to` | ObjectId (`Place`) | Required, indexed |
| `bidirectional` | Boolean | Default `true` |
| `lengthM` | Number | Required, `>= 1` |
| `geometry` | GeoJSON LineString | `{ type: 'LineString', coordinates: [[lng, lat], ...] }` |
| `hasStairs` | Boolean | Default `false` |
| `stairCount` | Number | Default `0` |
| `hasRamp` | Boolean | Default `false` |
| `hasLift` | Boolean | Default `false` |
| `slopePercent` | Number | Signed gradient from `from -> to` (negated in reverse) |
| `widthM` | Number | Clear width in metres (`0.3..30`) |
| `surface` | String | e.g., `paved_asphalt`, `concrete_ramp`, `stone_steps` |
| `type` | String | `walkway \| ramp \| steps \| lift` |
| `status` | String | `'open' \| 'blocked' \| 'under_repair'`, indexed |
| `activeBlockingReports` | `[ObjectId (Report)]` | Prevents premature reopening when multiple verified barriers exist |

---

## 4. `reports` (`server/src/models/Report.js`)

| Field | Type | Constraints / Notes |
|---|---|---|
| `reporter` | ObjectId (`User`) | Required, indexed |
| `pathwayId` | ObjectId (`Pathway`) | Optional, indexed |
| `pathwayName` | String | Denormalized label |
| `placeId` | ObjectId (`Place`) | Optional |
| `placeName` | String | Denormalized label |
| `location` | GeoJSON Point | `{ type: 'Point', coordinates: [lng, lat] }`, `2dsphere` index |
| `category` | String | `broken_ramp \| stairs \| narrow_pathway \| blocked_pathway \| uneven_surface \| blocked_path \| damaged_lift \| steep_slope \| damaged_footpath \| other` |
| `description` | String | Required, 10–1000 chars |
| `photoPath` | String | Disk path inside `uploads/` |
| `photoUrl` | String | Public `/uploads/<filename>` URL |
| `status` | String | `'pending' \| 'verified' \| 'disputed' \| 'resolved' \| 'rejected'`, indexed |
| `confirmCount` | Number | Atomic counter, default `0` |
| `disputeCount` | Number | Atomic counter, default `0` |
| `resolvedBy` | ObjectId (`User`) | Admin user who resolved |
| `resolvedAt` | Date | Timestamp of resolution |
| `adminNote` | String | Admin moderation note |
| `timeline` | Array | `[{ action, actor, timestamp, note }]` |

---

## 5. `votes` (`server/src/models/Vote.js`)

| Field | Type | Constraints / Notes |
|---|---|---|
| `report` | ObjectId (`Report`) | Required |
| `user` | ObjectId (`User`) | Required |
| `type` | String | `'confirm' \| 'dispute'` |

**Compound Index:** `{ report: 1, user: 1 }` with `{ unique: true }` prevents duplicate voting at the database layer.
