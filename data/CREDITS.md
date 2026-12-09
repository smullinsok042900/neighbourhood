# Real-world data and environment credits

## Choctaw, Oklahoma OSM extract

- **File:** `public/data/choctaw-osm.json`
- **Source:** OpenStreetMap contributors, https://www.openstreetmap.org/
- **Area:** approximately 35.49–35.515 N, 97.29–97.25 W (Choctaw, Oklahoma)
- **License:** Open Database License (ODbL) 1.0, https://opendatacommons.org/licenses/odbl/1-0/
- **Attribution:** © OpenStreetMap contributors. Map data is available under the ODbL.
- **Provenance:** extracted with the OpenStreetMap API by `scripts/choctaw-extract.mjs`; the checked-in file makes the real-world test area reproducible when Overpass is unavailable or rate-limited.
- **Contents:** roads, building footprints, land use, water, parking, barriers, points of interest, signals and tagged trees. Heights/facades are estimated unless explicitly tagged in OSM.

## HDRI environment

- **File:** `public/env/kloppenheim_06_puresky_1k.hdr`
- **Title:** Kloppenheim 06 (Pure Sky)
- **Source:** Poly Haven, https://polyhaven.com/a/kloppenheim_06_puresky
- **License:** CC0 1.0 Universal (public domain). No attribution is required; this credit is retained for provenance.
- **Use:** image-based lighting/reflections and the daytime sky backdrop. A 1K HDRI is deliberate for mobile texture memory.

## App icons

- **Files:** `public/icons/apple-touch-icon.png` (180×180), `public/icons/icon-192.png`, `public/icons/icon-512.png`
- **Source:** rendered from the project's own `public/icons/icon.svg` (original artwork made for this game), with the rounded corners removed so iOS can apply its own mask.
- **License:** same as the project. No third-party content.
- **Use:** the iPhone Home Screen icon (`apple-touch-icon`) and the PNG icons in `manifest.webmanifest`.

## Authored models

See `public/models/CREDITS.md` for the rigged hero, Ferrari 458 and their licenses. Do not remove the Ferrari CC BY 4.0 attribution when distributing the game.
