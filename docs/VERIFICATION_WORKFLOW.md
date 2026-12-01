# Community Barrier Reporting & Verification Workflow

PathAble balances rapid community reporting with protection against false positives by separating **submission** from **map blocking**.

---

## 1. Report Lifecycle States

| Status | Blocks Pathway? | Trigger |
|---|---|---|
| `pending` | **No** | Initial state upon `POST /api/reports` |
| `verified` | **Yes** | Community confirmation threshold met OR administrator verifies |
| `disputed` | **No** | Community dispute margin met (queued for admin review) |
| `resolved` | **No** | Administrator marks repaired; reopens pathway if no other active blockers remain |
| `rejected` | **No** | Administrator marks invalid/duplicate |

---

## 2. Configurable Community Thresholds

Configured in `server/src/config/constants.js` (and `.env`):

- `VERIFY_NET_CONFIRMATIONS = 2`
- `DISPUTE_MARGIN = 2`

After each vote via `POST /api/reports/:id/vote`:
1. Reporters cannot vote on their own report (`403 SELF_VOTE_FORBIDDEN`).
2. `Vote` unique compound index `{ report: 1, user: 1 }` prevents duplicate votes (`409 DUPLICATE_VOTE` if voting the same type twice; switching between `confirm` and `dispute` atomically adjusts both counters).
3. `Report` counters (`confirmCount`, `disputeCount`) are updated atomically via `$inc`.
4. `evaluateThreshold` checks the updated document:
   - If `(status === 'pending' || status === 'disputed')` and `(confirmCount - disputeCount) >= VERIFY_NET_CONFIRMATIONS`:
     - Transitions report to `verified`
     - Appends timeline entry
     - Calls `pathwayService.blockPathway(pathwayId, reportId)` (`$addToSet` on `activeBlockingReports`, sets `status = 'blocked'`, invalidates graph cache).
   - Else if `status === 'pending'` and `(disputeCount - confirmCount) >= DISPUTE_MARGIN`:
     - Transitions report to `disputed` for admin inspection without altering routing.

---

## 3. Pathway Restoration Policy

When an administrator sets a report to `resolved` or `rejected` via `PATCH/PUT /api/admin/reports/:id`:
1. `pathwayService.reopenPathwayIfClear` removes `reportId` from `pathway.activeBlockingReports` via `$pull`.
2. If that report was actively blocking the pathway, the service checks whether any other entries remain in `activeBlockingReports` or any other `verified` reports reference that pathway.
3. Only when **zero** active blocking reports remain does `pathway.status` return to `'open'`, followed by `invalidateGraphCache()`.
