# Third-party asset credits

## character-man-opt.glb

- **Asset:** Man Base Mesh (rigged)
- **Author / source:** Grab3D — https://grab3d.com/models/characters/man-base-character/
- **Original download:** https://grab3d.com/dl/man-base-character-rigged/man-base-character-rigged.glb
- **License:** CC0 1.0 Universal (public domain). Commercial use permitted; no attribution required.
- **Original contents:** 262,348 triangles, 4K PBR textures, 24-joint humanoid rig, `walk` and `run` clips, 1.80 m tall, soles at origin.
- **Modifications:** Decimated to 73,454 triangles; textures resized to 1024 px; base colour is gutter-padded PNG, normal/metallic-roughness maps remain WebP; renamed for the project. Geometry proportions, rig, and clips are otherwise unchanged.
- **Runtime:** `src/entities/RiggedCharacter.js`; fetched from `models/characters/character-man-opt.glb`.
- **Runtime derivatives:** bounded head/body deformation and optional skinned face/forearm/hand
  shells reuse this CC0 mesh and its weights. Tattoo artwork is selected and processed locally;
  no owner's artwork or derived personal character is included in the distributed asset files.

### Clothing-gutter repair (reviewed partial improvement)

- The current source URL above was retrieved on **2026-12-03**: 11,354,468-byte GLB,
  SHA-256 `3038f56e1225d0ef9692189ed19ff688f1424e669281148a4cc6995fed568496`.
  This retrieval contains a **2048 × 2048 JPEG** base-colour atlas. The historic integration
  record above listed 4K; this current retrieval does not establish the historical file's resolution.
- Only the base-colour image in `character-man-opt.glb` is replaced.
  Actual source RGB is extended into unused UV gutters, then resized with Lanczos to 1024 × 1024
  and encoded as lossless RGB PNG. Used source texels are unchanged before resizing. This copies
  public source pixels; it does not repaint clothing or include private images.
- Geometry, UVs, rig, clips, material, sampler, normal and metallic/roughness map byte streams
  remain unchanged. There are no added maps, materials or draw calls. The skin classifier is unchanged.
- Encoded GLB: **4,149,688 bytes** (previously 3,120,488); albedo: **1,125,049 bytes** (previously
  95,786). Decoded 1K RGBA8 albedo remains 4,194,304 bytes, or 5,592,404 including a complete mip chain.
  Albedo-repair GLB SHA-256: `e6f1ddf2a92b6d4359a6cc171bf69c6840a4d23901083e1434f25f7daa000151`.
- Author/license remain **Grab3D / CC0 1.0**. Reproduction: `scripts/build-hero-gutter-candidate.py`
  with the recorded public source and unchanged `50e9e43` hero as inputs. Actual default and approved
  fitted-A front/back/profile, four walk/run phases and seated views were reviewed at High/Low:
  orange fabric flecks are reduced, face/skin/rig retained. Residual tight-chart/minification seams
  remain; no physical iPhone cost was measured. Existing service-worker delivery needs a cache
  revision and warm-cache update check before calling this deployed.

## ferrari.glb (Ferrari 458 Italia)

- **Asset:** Ferrari 458 Italia
- **Author:** vicent091036 — https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6
- **Source / distribution:** https://threejs.org/examples/models/gltf/ferrari.glb (three.js examples)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 358,788 triangles, 51 meshes, 17 materials, separate `body`, glass, lights, trim and four named wheels; Draco-compressed, 1.7 MB. No textures.
- **Modifications:** Materials are cloned at runtime for paint, glass, lights and tires; the model is rotated 180° to match the game's vehicle forward axis; scale is normalised to the catalogued 4.53 m length. The GLB itself is unchanged.
- **Runtime:** `src/entities/AuthoredVehicle.js`; Draco decoder in `public/draco/`.
- **Attribution:** Per CC BY 4.0, this credit must remain with the distributed game. No Ferrari affiliation or endorsement is implied.

## Original factory-form vehicle modules

`src/entities/MonteCarloModel.js` and `src/entities/ViragoModel.js` are original
project code and geometry. No external mesh or personal photograph/texture is embedded. They use
the project's distribution terms; this repository has no standalone `LICENSE` file, and these
modules are not being declared CC0 or assigned a third-party geometry licence.

- **2000–2005 Chevrolet Monte Carlo road-car form:** the IFCAR public-domain photographs listed
  below supply reusable stock-body references. Nominal dimensions are 4.935 × 1.836 × 1.403 m,
  wheelbase 2.807 m and track 1.574 m. Trim and cabin are estimates; no personal plate, damage or
  photo texture is reproduced. Initial geometry report: 47,288 triangles, 37 meshes, 11 materials,
  zero image textures. It is an original approximation, not a scan or an exact reconstruction.
- **The owner's Monte Carlo `public/models/vehicles/monte-carlo-owner.glb`:** made by the game's
  owner and supplied by them for their own car in this project (source: their untextured GLB
  exported by ImageToStl.com; 300,000 triangles, one material, no textures). Prepared by
  `scripts/vehicles/mc_owner.py` (Blender 5 `bpy`): welded and oriented into the game frame,
  scaled to the factory 5.027 m length, split by region into paint, glass, lamps and black trim,
  window mouldings and B-pillars, opening doors with door cards, a lined cabin and the seats, dash
  and steering wheel from `scripts/vehicles/mc_build.py`, tail-lamp units with two round
  reflectors drawn to match a stock 2000–2005 lamp, the owner's four wheels split into spinning
  parts, then decimated and Draco-compressed. Result: 193,868 triangles, 18 named materials, zero
  image textures, about 0.76 MB. No photograph, plate or texture of the owner's car is embedded;
  their photos were viewed as references only. This file replaces the earlier authored
  `monte-carlo-2000.glb`; `mc_build.py` remains only as the cabin source.
- **The owner's 20-inch chrome six-spokes (`chrome-six-swept`, the Monte Carlo's default fit):**
  original geometry in `src/entities/DetailedWheels.js` (`forkFaceGeometry`, `forkHubGeometry`,
  `lugWellGeometry`, `forkWellGeometry`). Window outline, spoke widths, lug circle and cap size
  were measured off the owner's photo of their own wheels; no image data, logo or centre-cap
  emblem is reproduced. Six straight creased spokes, teardrop windows that close just inside the
  lip, a boss with five recessed lug holes and a domed cap, on the existing 0.338 m tyre. About
  15,600 triangles per wheel including tyre and brake, geometry shared between wheels, no textures. Saves made before the
  fitting get these wheels once; a later choice in the studio stands.
- **The owner's Yamaha XV1100 Virago `public/models/vehicles/virago-owner.glb`:** made by the
  game's owner and supplied by them for their own bike in this project (source: their untextured
  GLB, one fused mesh of 999,988 triangles, one material, no textures). Prepared by
  `scripts/vehicles/virago_owner.py` (Blender 5 `bpy`): welded into the game frame, stray floating
  pieces removed, scaled to the factory 1.525 m wheelbase, split by region into paint, pinstripe,
  chrome, alloy, engine, rubber, leather and lamp materials, the front end separated to steer about
  the 32.3° rake, the side stand separated for a 15° parked lean, and the scanned wheels and fused
  front fender replaced by original round wheels, discs, drum and a pinstriped fender from
  `scripts/vehicles/bike_wheels.py` on the measured axles. Decimated and Draco-compressed. Result:
  210,536 triangles, 15 named materials, zero image textures, about 0.83 MB. The rider's grips,
  seat and pegs ride in the root node's extras. No photograph or plate of the owner's bike is
  embedded; their photos were viewed as references only.
- **Procedural fallback chrome six-swept wheel module:** `src/entities/MonteCarloWheels.js` is original
  reusable project code and geometry, under the same project distribution terms above. It contains
  no photograph, image texture, brand mark, personal filename or saved owner profile. Six curved
  arms, flared rim feet and a hollow barrel replace the old five broad blades only when the
  `chrome-six-swept` option is selected. The separate centre cap and five-lug hub are estimates,
  not a verified aftermarket wheel identification. A 20-inch selection has a 0.508 m metal
  diameter with the existing 0.34 m tyre radius. The unchanged-body car with this option has
  48,984 triangles, 37 meshes, 11 materials and no image textures (47,288 triangles with the old
  chrome five-spoke option); legacy wheel buffers remain unchanged. Matching gameplay images,
  normal Studio registration and a native-touch straight garage/apron drive/brake/exit/reload were
  reviewed on clean `0496554` in Cloud Chromium. Chrome curvature/reflectance and exact wheel
  identity remain approximate; live steering/contact traces and physical-device cost are unverified.
- **Yamaha Virago XV1100 cruiser form:** the [Yamaha Communication Plaza XV1100 page](https://global.yamaha-motor.com/showroom/cp/collection/xv1100virago/)
  was viewed as a form/specification reference. Its pictured 1996 export example is not an exact
  1997 reference; the Yamaha photograph is copyrighted and **not redistributed**. Original geometry
  estimates the 1997 form at 2.285 × 0.840 × 1.190 m, wheelbase 1.525 m, with 18-inch front and
  15-inch rear rims. Initial geometry report: 29,804 triangles, 25 meshes, 11 materials, zero image
  textures. The current motorcycle is a parked display; riding is not implemented.

The source/specification audit does not establish final rendered accuracy. Matched in-game
reference comparisons and mobile performance acceptance remain separate verification steps.

## Public vehicle reference photographs (`vehicles/references/`)

These are real photographs for reference comparisons, not generated textures or a claim that the
owner's car has been reconstructed. All six were photographed by **IFCAR**, published on Wikimedia
Commons, and explicitly released by the photographer into the **public domain (PD-self)** for any
purpose. They are redistributed unchanged apart from local filenames; no project image processing
was applied. The file-description pages below carry the original release and dimensions. Sources
and files were checked on 2026-12-02.

| Local file | Original photograph / source | Dimensions | View / limitation |
| --- | --- | --- | --- |
| `monte-carlo-2000-2005-silver.jpg` | [2000-2005 Chevrolet Monte Carlo.jpg](https://commons.wikimedia.org/wiki/File:2000-2005_Chevrolet_Monte_Carlo.jpg) | 2466 × 1290 | Front-left three-quarter; stock SS example |
| `monte-carlo-2000-2005-white.jpg` | [00-05 Chevrolet Monte Carlo.jpg](https://commons.wikimedia.org/wiki/File:00-05_Chevrolet_Monte_Carlo.jpg) | 2544 × 1460 | Front-right three-quarter; stock body, no trim inferred for the owner |
| `monte-carlo-2004-2005-ss-silver.jpg` | [04-05 Chevrolet Monte Carlo SS.jpg](https://commons.wikimedia.org/wiki/File:04-05_Chevrolet_Monte_Carlo_SS.jpg) | 1111 × 476 | Front-left, near-side three-quarter; SS trim |
| `monte-carlo-2000-2005-yellow.jpg` | [ChevroletMonteCarlo.jpg](https://commons.wikimedia.org/wiki/File:ChevroletMonteCarlo.jpg) | 1251 × 516 | Front-left three-quarter; SS example with spoiler |
| `monte-carlo-2000-2005-ls.jpg` | [Chevrolet Monte Carlo LS.jpg](https://commons.wikimedia.org/wiki/File:Chevrolet_Monte_Carlo_LS.jpg) | 2376 × 1357 | Front-left three-quarter; LS example without an SS badge |
| `ferrari-458-italia-2011.jpg` | [Ferrari 458 Italia -- 05-18-2011.jpg](https://commons.wikimedia.org/wiki/File:Ferrari_458_Italia_--_05-18-2011.jpg) | 1960 × 1008 | Front-left three-quarter; stock Ferrari 458 Italia |

The Monte Carlo photographs document the **2000–2005 road-car body**, with visible stock-trim
differences. They do not establish the owner's unconfirmed trim/engine, matte finish, aftermarket
20-inch rim design, tyre size, tint, ride height or cabin. Those details require the owner's local
phone photographs. The set has oblique views, not calibrated orthographic front/profile/rear views;
do not report a full multi-view shape validation from it.

## MediaPipe models (`public/models/mediapipe/`)

- **Face Landmarker** (`face_landmarker.task`) — Google MediaPipe, Apache 2.0.
  https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker
  478 landmarks with 3D coordinates, head pose and 52 expression blendshapes.
- **Pose Landmarker (lite)** (`pose_landmarker_lite.task`) — Google MediaPipe, Apache 2.0.
  33 body landmarks with world coordinates, used for body proportions.
- **Hair Segmenter** (`hair_segmenter.tflite`) and **Selfie Segmenter**
  (`selfie_segmenter.tflite`) — Google MediaPipe, Apache 2.0.
- **WebAssembly runtime** (`wasm/vision_wasm_internal.{js,wasm}`) — copied unmodified from the
  `@mediapipe/tasks-vision` 1.2.3 npm package, Apache 2.0.
- **Canonical face mesh** (`tests/fixtures/canonical_face_model.obj`) — Google MediaPipe,
  Apache 2.0. 468 vertices; used as the neutral template for measured face ratios and as a
  synthetic landmark fixture in `scripts/reconstruction-tests.mjs`. Not shipped to the client.

All four models are stored locally so reconstruction works without a CDN and photos never leave
the device.
