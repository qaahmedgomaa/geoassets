# ADR-06 — Image storage and validation

| Item | Value |
|---|---|
| Status | **Proposed** (Phase 03 Step 1, for review) |
| Date | 2026-12-10 |
| Serves | REQ-AST-07, REQ-AST-04, REQ-MAP-04; BR-03; NFR-06, NFR-07, NFR-08; MSG-08, MSG-31 |
| Related | ADR-01, ADR-05, ADR-09 |

## Context
- One optional image per asset; JPG or PNG; max 5 MB; a new image replaces the old one; "Remove" deletes it (BR-03).
- Images are shown on the details screen and as a thumbnail in the map popup (REQ-MAP-04).
- No data is public (NFR-08): images must only be visible to logged-in users.
- Phone photos can contain the GPS position and device data in their metadata (EXIF).

## Options

| Criterion | A. Files on the server disk (media folder), served through an authenticated view | B. Inside the database (BLOB column) | C. Cloud object storage (e.g. S3-compatible) |
|---|---|---|---|
| Fit | Good; simple backups (copy folder) | Works; database grows quickly (10,000 × up to 5 MB) | Good at scale |
| Simplicity | Simple | Simple code, heavy DB | Account, keys, network |
| Licence / cost | Free | Free | Paid service; data location question (TQ-07) |
| Effort (2 days) | Low | Low | Medium |
| Risk | Low (disk space) | DB size and backup time | External dependency |

## Decision
**Option A — files on disk in a media folder outside the public static folder, served only through an authenticated
API endpoint** (`GET /api/assets/{id}/image` and `/thumbnail`, any logged-in role; 401 otherwise).

Validation on the **server** (the front end does the same checks only for early feedback):
1. Request size: refuse above 5 MB before reading the body further (`MSG-08`, HTTP 400).
2. Open with **Pillow** and verify it is a real image; the detected format must be **JPEG or PNG**
   (by content, not by file name or browser-sent type). Otherwise `MSG-08`.
3. Guard against "image bombs": refuse images above a pixel limit (e.g. 40 megapixels).
4. **Re-save** the image with Pillow (same format, orientation applied): this removes EXIF/metadata, including the
   phone's GPS position, and neutralizes files that are images and something else at the same time.
5. Create a **thumbnail** (max 320 px) for the popup and lists.
6. Store with a random name (UUID); the original file name is not used on disk.

Replace = store the new files, then delete the old ones. Remove = delete files and clear the field.
Archiving an asset keeps its image (the record is kept, BR-04).

## Reasons
- Simplest storage that keeps images private, light pages (thumbnails for 10,000 markers' popups), and server-side
  validation that cannot be bypassed.

## Consequences
- Libraries: **Pillow** (licence MIT-CMU / HPND, free).
- The media folder must be included in backups and in the delivery setup (ADR-09).
- Re-saving can change the file size slightly; the 5 MB limit applies to the uploaded file.
