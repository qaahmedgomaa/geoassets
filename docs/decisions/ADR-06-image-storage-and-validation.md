# ADR-06 — Image storage and validation

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** |
| Date | 2026-12-10 (revision 2 — Node.js stack) |
| Serves | REQ-AST-07, REQ-AST-04, REQ-MAP-04; BR-03; NFR-06, NFR-07, NFR-08; MSG-08, MSG-31 |
| Related | ADR-01, ADR-05, ADR-09 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | Files on disk; Pillow (Python) validation, re-save, thumbnail. |
| 2 | 2026-12-10 | Same storage and rules on Node.js: `@fastify/multipart` for upload limits, **sharp** for content validation, metadata removal and thumbnails. |
| 3 | 2026-12-10 | User review: LGPL-3.0 libvips in sharp's prebuilt binaries flagged for the organization's licence review (joint review); fallback named. |

## Context
- One optional image per asset; JPG or PNG; max 5 MB; a new image replaces the old one; "Remove" deletes it (BR-03).
- Images are shown on the details screen and as a thumbnail in the map popup (REQ-MAP-04).
- No data is public (NFR-08): images must only be visible to logged-in users.
- Phone photos can contain the GPS position and device data in their metadata (EXIF).

## Options — storage

| Criterion | **A. Files on the server disk (data folder), served through an authenticated route** | B. Inside the database (BLOB column) | C. Cloud object storage (S3-compatible) |
|---|---|---|---|
| Fit | Good; simple backups (copy folder) | Works; database grows quickly (10,000 × up to 5 MB) | Good at scale |
| Simplicity | Simple | Simple code, heavy DB | Account, keys, network |
| Licence / cost | Free | Free | Paid service; data location question (TQ-07) |
| Effort (2 days) | Low | Low | Medium |
| Risk | Low (disk space) | DB size and backup time | External dependency |

## Options — image validation and processing (Node.js)

| Criterion | **A. sharp (libvips)** | B. Jimp (pure JavaScript) | C. `file-type` (magic bytes only) |
|---|---|---|---|
| Detects real format by content | Yes (decodes the image) | Yes (decodes) | Yes (header only — a file can have a valid header and broken/hostile content) |
| Removes metadata (EXIF / GPS) | Yes: re-encoding drops metadata by default | Yes on re-encode | No |
| Thumbnails, auto-rotation | Yes, fast | Yes, slow and memory-heavy for 12-MP phone photos | No |
| Pixel-bomb guard | `limitInputPixels` option | Manual | No |
| Licence | sharp **Apache-2.0**; bundled prebuilt libvips **LGPL-3.0-or-later** (dynamically linked, unmodified — allowed for use in an internal app) | MIT | MIT |
| Install | Prebuilt binaries for Windows / Linux / macOS on current Node LTS | Pure JS | Pure JS |

## Decision
**Storage: option A** — files in the data folder (outside the static web folder), served only through authenticated
routes `GET /api/assets/:id/image` and `/thumbnail` (any logged-in role; 401 otherwise; 404 for archived assets as for
the asset itself). Response headers: correct `Content-Type`, `X-Content-Type-Options: nosniff`, `Cache-Control: private`.

**Upload: `@fastify/multipart`** with limits `fileSize = 5 MB`, `files = 1`, `fields` small. A larger file is stopped
while streaming (not read fully into memory) → HTTP 400 `MSG-08`.

**Validation and processing on the server with sharp** (the front end only pre-checks type and size for quick feedback):
1. Read metadata with sharp; the detected format must be **`jpeg` or `png`** (by content, not by file name or the
   browser-sent type). Anything else, or a file sharp cannot decode → `MSG-08`.
2. Pixel limit: `limitInputPixels = 40,000,000` (40 MP) against "image bombs" → `MSG-08`.
3. **Re-encode** in the same format with `.rotate()` (applies EXIF orientation first). sharp drops all metadata unless
   asked to keep it, so **EXIF, GPS position and device data are removed**, and files that are "an image and something
   else" are neutralized. A unit test checks that a test photo with GPS EXIF has no EXIF after upload.
4. Create a **thumbnail** (max 320 px, same format) for the popup and lists.
5. Store with a random name (`crypto.randomUUID()`); the original file name is not used on disk.

Replace = store the new files, update the record, then delete the old files. Remove = delete files and clear the field.
Archiving an asset keeps its image (the record is kept, BR-04).

## Reasons
- Simplest storage that keeps images private; sharp is the standard, fast Node image library and covers validation,
  metadata removal and thumbnails in one dependency.

## Consequences
- The data folder (SQLite file + images) must be included in backups and in the delivery setup (ADR-09).
- Re-encoding can change the file size slightly; the 5 MB limit applies to the uploaded file.
- **Licence note for the joint review:** sharp itself is Apache-2.0, but its **prebuilt binaries include libvips under
  LGPL-3.0-or-later** (plus small libraries under permissive licences, listed by sharp). We use them unmodified and
  dynamically linked, which LGPL allows, but **the organization may need to review LGPL components under its licence
  policy** (technical-decisions.md section 2a). If LGPL is not acceptable, the fallback is option B (Jimp, MIT) for
  re-encoding — slower and more memory per upload, with the same rules. Listed again in the Phase 06 release notes.

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| @fastify/multipart | Upload parsing with size limits | MIT |
| sharp | Validate, re-encode (strip metadata), thumbnail | Apache-2.0 |
| libvips (bundled with sharp) | Image engine | LGPL-3.0-or-later |
