# TD-03 — C2 script sent a sea point as "Dammam" (test defect, found by the user at C2, 2026-12-15)

| Item | Value |
|---|---|
| Symptom | User's C2 run 125903: `FAIL T-13 Asset in Dammam -> 201`, got 400 MSG-06 (`../c2-review-2026-12-15.txt`) |
| Cause | The script moved every "inside" point north by `(run % 997) × 0.0003°` (to avoid the 10 m rule across runs). Run 125903 → +0.0843° → **26.5050, 50.0888**, about 9 km north of Dammam |
| That point | Outside the boundary polygon, 2.3 km from its edge. The OpenStreetMap tile at zoom 16 that holds it (16/41886/27760) is a single colour, **#AAD3DF = water**: Tarout Bay, at sea |
| Product | Correct: MSG-06 for a sea point is BR-16 with TQ-02's default (no tolerance), unchanged |
| Boundary check | Full-detail geoBoundaries polygon (78,508 vertices, not simplified). Real coastal land points accepted: Dammam centre and corniche, Khobar centre and corniche (≈ 370 m from the line), Jubail, Qatif, Tarout island, Jeddah corniche (≈ 360 m) and Al-Balad, Yanbu. Clear sea points refused: Tarout Bay, Gulf off Dammam / Jubail, Red Sea off Jeddah / Yanbu |
| Fix | Fixed points, no per-run offset (each run has its own category, so the 10 m rule never meets earlier runs); the coastal and sea points above added, plus the TD-03 point as a sea check. Result on port 5055: `../c2-review-2026-12-15-after-TD-03.txt` (54 passed) |

Tiles: © OpenStreetMap contributors (ODbL), fetched once from tile.openstreetmap.org for this evidence.
