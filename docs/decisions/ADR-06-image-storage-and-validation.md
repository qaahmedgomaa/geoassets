# ADR-06 — Image storage and validation

| Item | Value |
|---|---|
| Status | **Decided by the user (2026-12-13, D-58)** — approved in the joint approval, 2026-12-13 (D-80) |
| Date | 2026-12-13 (revision 5 — licences re-verified, 9 criteria, Oracle production; decision unchanged) |
| Serves | REQ-AST-07, REQ-AST-04, REQ-MAP-04; BR-03; NFR-06, NFR-07, NFR-08; MSG-08, MSG-31 |
| Related | ADR-01, ADR-05, ADR-09 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | Files on disk; Pillow (Python) validation, re-save, thumbnail. |
| 2 | 2026-12-10 | Node.js: `@fastify/multipart` limits, **sharp** validation, metadata removal, thumbnails. |
| 3 | 2026-12-10 | LGPL-3.0 libvips in sharp's binaries flagged for licence review; fallback named. |
| 4 | 2026-12-10 | **ASP.NET Core stack (ADR-01 rev 3).** Built-in multipart / request-size limits; **SkiaSharp (MIT; Skia BSD-3-Clause)** for validation, re-encoding and thumbnails. Licences of .NET image libraries compared; **ImageSharp not chosen** (Six Labors Split License). The libvips LGPL point (L-01) no longer applies. Storage and rules unchanged. |
| 5 | 2026-12-13 | Batch 3: **licences re-verified at the source** (below); storage options re-checked now that production uses **Oracle** (BLOB option compared again); 9-criteria table; revisit triggers. Decision unchanged: files on disk + SkiaSharp. |

## Licences verified (2026-12-13)
| Library | Licence found | Source |
|---|---|---|
| SixLabors.ImageSharp | **Six Labors Split License 1.0** (June 2022): Apache-2.0 only if used in open-source / source-available software, as a transitive dependency, by a for-profit under **USD 1M** annual gross revenue, or by a non-profit/charity; **"all other scenarios"** → Six Labors Commercial License. Commercial plans from USD 799/year (Boutique) to 4,999/year (Enterprise); a licence key is needed to build. How a government body is classified is unclear → **not chosen** (needs legal review or a paid licence). | [ImageSharp LICENSE](https://github.com/SixLabors/ImageSharp/blob/main/LICENSE), [Six Labors pricing](https://sixlabors.com/pricing/) |
| SkiaSharp | **MIT** (copyright Xamarin, Microsoft); no revenue clause, no copyleft | [SkiaSharp LICENSE.md](https://github.com/mono/SkiaSharp/blob/main/LICENSE.md) |
| Skia (native engine inside SkiaSharp) | BSD-3-Clause | Checked 2026-12-10; re-checked at pinning (T-01) |
| Magick.NET | Apache-2.0 + bundled native licences | Checked 2026-12-10 (not chosen) |

## Options on the 9 criteria (rev 5)

| Criterion | **A. Files on disk + SkiaSharp** | B. Oracle BLOB + SkiaSharp | C. Cloud object storage | D. Files on disk + ImageSharp |
|---|---|---|---|---|
| 1. Fit to Features (F-05, BR-03) | High | High | High | High |
| 2. Organization's technologies | Files on IIS server (usual) | Oracle (theirs) | Not used (UNKNOWN) | — |
| 3. Team skills | High | High | Low | High |
| 4. Development and maintenance | Simple; folder in backups | DB grows (10,000 × up to 5 MB); same code must also work on SQLite | Account, keys | Simplest API |
| 5. Security and performance | Served only through authenticated routes; fast file streaming | Image reads load the database | Network dependency | same as A |
| 6. Scalability | One server: local folder; several servers: shared folder (ADR-13 trigger) | Shared by design | Best | same as A |
| 7. Licence / cost | **MIT**, free | Free; Oracle storage | Paid; data residency (TQ-07) | **Commercial licence may be required** |
| 8. Testing and delivery | Same on dev, demo, production | Two DB paths for large binaries | External service in tests | same as A |
| 9. Product continuity | Microsoft-maintained SkiaSharp | — | — | Vendor licence terms may change |

**Recommendation: A** (unchanged). **User decision (2026-12-13, D-58): A confirmed.**

## Revisit triggers
- GeoAssets runs on more than one app server (ADR-13) → image folder on a shared path, or Oracle BLOB / object storage (new ADR).
- More than one image per asset or large volumes (new BO rule) → storage review.
- SkiaSharp native assets unavailable for the server OS → Magick.NET (licence review first).

## Context
- One optional image per asset; JPG or PNG; max 5 MB (= 5,242,880 bytes, P-12); a new image replaces the old one;
  "Remove" deletes it (BR-03).
- Shown on the details screen and as a thumbnail in the map popup (REQ-MAP-04). Images only for logged-in users (NFR-08).
- Phone photos can contain the GPS position and device data in their metadata (EXIF).

## Options — storage (unchanged since rev 1)

| Criterion | **A. Files on the server disk (data folder), served through an authenticated route** | B. Database BLOB | C. Cloud object storage |
|---|---|---|---|
| Fit / simplicity | Good; backups = copy folder | Database grows quickly (10,000 × up to 5 MB); on Oracle a BLOB tablespace | Account, keys, network |
| Licence / cost | Free | Free | Paid; data location question (TQ-07) |
| Risk | Low (disk space) | DB size and backup time | External dependency |

## Options — image validation and processing (.NET) — licences checked carefully

| Criterion | **A. SkiaSharp** | B. Magick.NET (ImageMagick) | C. SixLabors.ImageSharp | D. System.Drawing.Common |
|---|---|---|---|---|
| Licence | **MIT** (SkiaSharp); native **Skia BSD-3-Clause** | Apache-2.0 (Magick.NET); ImageMagick licence (Apache-2.0 style); the native build bundles many delegate libraries with **their own licences**, to be listed if chosen | **Six Labors Split License 1.0**: Apache-2.0 only for open-source use, transitive dependencies, or for-profit users under **USD 1 million** annual gross revenue; **otherwise a paid commercial licence**. How it applies to a government organization is unclear → would need legal review or a licence | MIT, but **Windows-only since .NET 6** and Microsoft advises against it for server-side use |
| Detects real format by content | Yes: `SKCodec` reads the encoded format (`EncodedFormat`) | Yes | Yes | Partly |
| Pixel-bomb guard **before** decoding | Yes: image size known from `SKCodec.Info` before pixels are decoded | Yes (resource limits) | Yes | No |
| Removes metadata (EXIF / GPS) | Yes: re-encoding from decoded pixels writes no metadata | Yes (`Strip()`) | Yes | Mostly |
| EXIF orientation | `SKCodec.EncodedOrigin` → rotate before re-encoding (own ~15 lines) | `AutoOrient()` | `AutoOrient()` | Manual |
| Native binaries | Win x64 included (`SkiaSharp.NativeAssets.Win32`); Linux CI needs `SkiaSharp.NativeAssets.Linux.NoDependencies` (MIT) | Large native package (tens of MB) | None (managed) | Windows GDI+ |
| Alignment / maintenance | Microsoft-maintained (.NET Foundation), widely used | Community, active | Active | Deprecated for servers |

## Decision
**Storage: option A** — files in the data folder (outside `wwwroot`), served only through authenticated routes
`GET /api/assets/:id/image` and `/thumbnail` (any logged-in role; 401 otherwise; 404 for archived assets). Response
headers: stored `Content-Type`, `X-Content-Type-Options: nosniff`, `Cache-Control: private, max-age=3600`.
*Implemented (2026-12-15, #27, user decision D-84):* the security-headers middleware sets `no-store` on `/api` only
when the endpoint set no `Cache-Control`; the image routes set the value above. Asset details return `imageVersion`
(12 hex of a SHA-256 of the image key — the storage name is not shown); the front end puts it in the image URL
(`?v=`), so a replaced photo always has a new URL and an old cached copy is never shown. Tests: `ImagesApiTests`.

**Upload:** `POST /api/uploads/images` (multipart, one field `file`) with built-in limits:
`[RequestSizeLimit]` on the action (5,242,880 bytes + small multipart overhead) and
`FormOptions.MultipartBodyLengthLimit = 5,242,880`; a larger file is stopped while reading → **413** `MSG-08`
(technical-spec 3.1). Under IIS, `web.config` `maxAllowedContentLength` is set a little above the limit so IIS does not
answer with its own error page first (ADR-09).

**Validation and processing on the server with SkiaSharp** (the front end only pre-checks type and size):
1. Open the stream with `SKCodec.Create`; the encoded format must be **`Jpeg` or `Png`** (by content, not by file name
   or browser-sent type). Anything else, or a file Skia cannot read → `MSG-08`.
2. **Pixel limit before decoding:** width × height from `SKCodec.Info` must be ≤ **40,000,000** (40 MP) → else `MSG-08`.
3. Decode; apply the **EXIF orientation** (`EncodedOrigin`); **re-encode** in the same format (JPEG quality 85, PNG
   lossless). Encoding from decoded pixels writes **no EXIF, GPS or device data**, and files that are "an image and
   something else" are neutralized. A unit test checks that a photo with GPS EXIF has no EXIF after upload.
4. Create a **thumbnail** (longest side 320 px, same format, high-quality sampling).
5. Store with a random name (`Guid.NewGuid()`); the original file name is not used on disk.
6. The pre-upload is kept in `data/tmp` for 1 hour (P-07); upload IDs are validated as GUIDs (no path traversal).

Replace = store the new files, update the record, then delete the old files. Remove = delete files and clear the field.
Archiving an asset keeps its image (BR-04).

## Reasons
- Simplest storage that keeps images private; SkiaSharp is MIT / BSD-3 (OSI-approved, no revenue clause, no copyleft),
  maintained by Microsoft, and covers validation, metadata removal and thumbnails in one dependency.
- ImageSharp would be the most convenient API, but its Split License may require a paid licence for this organization;
  Magick.NET is possible (Apache-2.0) but heavier and with many bundled native licences to review.

## Consequences
- The data folder (SQLite file, images, Data Protection keys) must be in backups and in the delivery setup (ADR-09).
- Re-encoding can change the file size slightly; the 5 MB limit applies to the uploaded file.
- The orientation step is our own code → covered by a unit test with an EXIF-rotated fixture (TC-13).
- CI on Linux adds the `SkiaSharp.NativeAssets.Linux.NoDependencies` package; the IIS server (Windows x64) uses the
  Windows native assets included by default.
- **L-01 (libvips LGPL) is withdrawn**: no LGPL component remains in the chosen stack.

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| ASP.NET Core multipart / `IFormFile`, request size limits | Upload parsing with limits | MIT |
| SkiaSharp (+ SkiaSharp.NativeAssets.Win32, + SkiaSharp.NativeAssets.Linux.NoDependencies for CI) | Validate, re-encode (strip metadata), thumbnail | MIT |
| Skia (native, inside the SkiaSharp native assets) | Image engine | BSD-3-Clause |
| *Not chosen:* SixLabors.ImageSharp | — | Six Labors Split License 1.0 (commercial above the revenue threshold) |
| *Not chosen:* Magick.NET | — | Apache-2.0 (+ bundled native licences) |
