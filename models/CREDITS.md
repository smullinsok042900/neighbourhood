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

## Scanned pedestrians (`characters/people/`)

Four scanned people from Renderpeople walk the pavements alongside the tinted
hero-mesh pedestrians. `scripts/people/import_person.py` bakes the hero's own
`walk` and `run` clips (from `character-man-opt.glb`, CC0) onto each person's
skeleton, scales the centimetre source to metres, resizes the colour texture to
1024 px WebP, drops the normal map and Draco-compresses the mesh. The people's
geometry, UVs and skin weights are otherwise unchanged. The source's own idle
clip (Sophia) is not used.

- **Author:** Renderpeople — https://sketchfab.com/renderpeople
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Runtime:** `src/entities/PersonModel.js`, used by `src/game/Pedestrians.js`.
- **Attribution:** these credits must remain with the distributed game.

### carla.glb

- **Asset:** Carla Rigged 001 - Rigged 3D Business Women
- **Source:** https://sketchfab.com/3d-models/carla-rigged-001-rigged-3d-business-women-acf520f450d14dd799f98a6fede3edf5
- **Contents:** 19,988 triangles, one material, 1024 px colour texture; 0.40 MB.

### claudia.glb

- **Asset:** Claudia Rigged 002 - 3D Rigged Business Women
- **Source:** https://sketchfab.com/3d-models/claudia-rigged-002-3d-rigged-business-women-c659bd0accab47c6bbe390cf822a2b92
- **Contents:** 21,492 triangles, one material, 1024 px colour texture; 0.38 MB.

### eric.glb

- **Asset:** Eric Rigged 001 - Rigged 3D Business Man
- **Source:** https://sketchfab.com/3d-models/eric-rigged-001-rigged-3d-business-man-a46bc9f67aaa415bb4f3241eef900e7f
- **Contents:** 20,542 triangles, one material, 1024 px colour texture; 0.36 MB.

### sophia.glb

- **Asset:** Sophia Animated 003 - Animated 3D Woman
- **Source:** https://sketchfab.com/3d-models/sophia-animated-003-animated-3d-woman-dc448c3be0e74f96a55fb475a13433cf
- **Contents:** 16,475 triangles, one material, 1024 px colour texture; 0.36 MB.

### doctor.glb

- **Asset:** FREE DOWNLOAD: Male surgical doctor working 222
- **Author:** deep3dstudio — https://sketchfab.com/deep3dstudio
- **Source:** https://sketchfab.com/3d-models/free-download-male-surgical-doctor-working-222-79e23af07d1243c789b3372c6ec72c27
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 30,000 triangles (decimated from 99,998), one material, 1024 px colour texture; 0.18 MB.
- **Notes:** a standing figure by the hospital entrance (`src/world/AuthoredBuildings.js`). Scaled from
  centimetres to metres with the soles at the origin; the normal map is not used.

## ferrari.glb (Ferrari 458 Italia)

- **Asset:** Ferrari 458 Italia
- **Author:** vicent091036 — https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6
- **Source / distribution:** https://threejs.org/examples/models/gltf/ferrari.glb (three.js examples)
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 358,788 triangles, 51 meshes, 17 materials, separate `body`, glass, lights, trim and four named wheels; Draco-compressed, 1.7 MB. No textures.
- **Modifications:** Materials are cloned at runtime for paint, glass, lights and tires; the model is rotated 180° to match the game's vehicle forward axis; scale is normalised to the catalogued 4.53 m length. The GLB itself is unchanged.
- **Runtime:** `src/entities/AuthoredVehicle.js`; Draco decoder in `public/draco/`.
- **Attribution:** Per CC BY 4.0, this credit must remain with the distributed game. No Ferrari affiliation or endorsement is implied.

## Authored catalog, traffic and police cars (`vehicles/cars/`)

Fifteen third-party car models replace the procedural catalog cars (the
Ferrari, Monte Carlo and Virago are listed separately). Each ships as one or two
files built by `scripts/vehicles/import_car.py` (settings in
`scripts/vehicles/car_configs.py`) and loaded by `src/entities/AuthoredCar.js`:
`<id>.glb`, the car you drive, buy or preview (about 150,000 triangles at most),
and `<id>-lod1.glb`, the traffic version (34k to 74k triangles, a handful of draw
calls; only for cars that appear in traffic).

**Modifications common to every car below:** scaled to the real car's length and
turned to the game's axes; the four wheels, front-wheel steering pivots, doors
(where modelled) and the steering wheel separated so they can spin, steer and
open; hidden duplicates and stray parts removed; materials renamed by role
(paint, glass, lamps) for paint colours, tint and working lamps; geometry
reduced with a surface-weighted decimation; textures limited to 2048 px and
re-encoded as WebP; Draco-compressed. The traffic version also joins the
moving parts into the body, removes every surface no view from outside the
car reaches (door shuts, the backs of panels, the engine) and bakes small trim
materials into vertex colours in matte, gloss and chrome groups.
None of the authors is affiliated with this project, and no manufacturer
affiliation or endorsement is implied by the car names.

### crown-victoria-police-2001.glb, crown-victoria-police-2001-lod1.glb

- **Asset:** 2001 Crown Victoria Police Interceptor Game Prop
- **Author:** 8sianDude — https://sketchfab.com/haoliu95
- **Source:** https://sketchfab.com/3d-models/2001-crown-victoria-police-interceptor-game-prop-9f30d360cee343efb5a441978ddb57bd
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 42,362 triangles (0.7 MB); traffic version 34,171 triangles (0.3 MB).
- **Notes:** The game's police car; its light bar flashes with the siren. Not sold at the dealer.
- **Attribution:** this credit must remain with the distributed game.

### vw-golf-gti-clubsport-2016.glb, vw-golf-gti-clubsport-2016-lod1.glb

- **Asset:** 2016 Volkswagen Golf GTI Clubsport Mk7
- **Author:** Ddiaz Design — https://sketchfab.com/ddiaz-design
- **Source:** https://sketchfab.com/3d-models/2016-volkswagen-golf-gti-clubsport-mk7-492301d401ea4fb7bb1cb63e980051d0
- **License:** Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0) — https://creativecommons.org/licenses/by-nc-sa/4.0/
- **Contents:** 92,407 triangles (1.6 MB); traffic version 48,119 triangles (0.7 MB).
- **Notes:** **ShareAlike:** the modified files are distributed under the same CC BY-NC-SA 4.0 licence. **NonCommercial:** usable only while the game is free and non-commercial.
- **Attribution:** this credit must remain with the distributed game.

### hyundai-kona.glb, hyundai-kona-lod1.glb

- **Asset:** Hyundai Kona
- **Author:** GT Cars — https://sketchfab.com/Car2022
- **Source:** https://sketchfab.com/3d-models/hyundai-kona-343a128d7284471b91e7c4575910722e
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 149,986 triangles (1.4 MB); traffic version 48,029 triangles (0.6 MB).
- **Notes:** The steering wheel (about sixty loose pieces) is lifted out around its measured hub so it turns as one.
- **Attribution:** this credit must remain with the distributed game.

### toyota-hilux-2022.glb, toyota-hilux-2022-lod1.glb

- **Asset:** 2022 Toyota Hilux
- **Author:** BHP3D — https://sketchfab.com/BHP3D
- **Source:** https://sketchfab.com/3d-models/2022-toyota-hilux-82bd37c5065040098fb0b86e07fcb959
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 150,434 triangles (2.0 MB); traffic version 66,768 triangles (0.9 MB).
- **Notes:** The source faces the other way; it is turned round.
- **Attribution:** this credit must remain with the distributed game.

### ford-mustang-shelby-gt500.glb, ford-mustang-shelby-gt500-lod1.glb

- **Asset:** Ford Mustang Shelby GT500
- **Author:** Jiaxing — https://sketchfab.com/saitoyang
- **Source:** https://sketchfab.com/3d-models/ford-mustang-shelby-gt500-0eaa7a16796540f29461ddae05ecdeb3
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 149,976 triangles (1.4 MB); traffic version 73,848 triangles (0.7 MB).
- **Attribution:** this credit must remain with the distributed game.

### toyota-supra-1993.glb, toyota-supra-1993-lod1.glb

- **Asset:** 1993 toyota supra
- **Author:** ShaheerHashmi — https://sketchfab.com/ShaheerHashmi
- **Source:** https://sketchfab.com/3d-models/1993-toyota-supra-0c810d1e1fc74f14b9254bba09539f7b
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 149,960 triangles (1.4 MB); traffic version 48,080 triangles (0.6 MB).
- **Attribution:** this credit must remain with the distributed game.

### porsche-911-carrera-s-2015.glb, porsche-911-carrera-s-2015-lod1.glb

- **Asset:** 2015 - Porsche 911 Carrera S | Mid-Poly
- **Author:** chiwei — https://sketchfab.com/chiwei2333
- **Source:** https://sketchfab.com/3d-models/2015-porsche-911-carrera-s-mid-poly-4cef7c1e22ab40fd937507eae9a62cd8
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 149,986 triangles (1.9 MB); traffic version 48,362 triangles (0.6 MB).
- **Attribution:** this credit must remain with the distributed game.

### mercedes-sl63-amg.glb, mercedes-sl63-amg-lod1.glb

- **Asset:** Mersedes-Benz SL63 AMG [Free]
- **Author:** Black Snow — https://sketchfab.com/BlackSnow02
- **Source:** https://sketchfab.com/3d-models/mersedes-benz-sl63-amg-free-f7a625e6f5de425e89e84ae2e92cad65
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 149,590 triangles (1.8 MB); traffic version 56,068 triangles (0.6 MB).
- **Attribution:** this credit must remain with the distributed game.

### buick-gnx-1987.glb, buick-gnx-1987-lod1.glb

- **Asset:** 1987 Buick Grand National Regal GNX
- **Author:** snafuj — https://sketchfab.com/snafuj
- **Source:** https://sketchfab.com/3d-models/1987-buick-grand-national-regal-gnx-4572494cd9cd432e8da50efb5c7a47c9
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 150,945 triangles (0.9 MB); traffic version 52,982 triangles (0.5 MB).
- **Attribution:** this credit must remain with the distributed game.

### ford-f100-1967.glb, ford-f100-1967-lod1.glb

- **Asset:** Ford F100 1967
- **Author:** Lokeig — https://sketchfab.com/lokeig
- **Source:** https://sketchfab.com/3d-models/ford-f100-1967-a030ed2751d645a59525372498228935
- **License:** Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0) — https://creativecommons.org/licenses/by-nc/4.0/
- **Contents:** 57,406 triangles (1.4 MB); traffic version 39,993 triangles (0.8 MB).
- **Notes:** **NonCommercial:** usable only while the game is free and non-commercial.
- **Attribution:** this credit must remain with the distributed game.

### lincoln-continental-mark-v-1977.glb, lincoln-continental-mark-v-1977-lod1.glb

- **Asset:** Lincoln Continental Mark V
- **Author:** Barbo — https://sketchfab.com/barbo-autos
- **Source:** https://sketchfab.com/3d-models/lincoln-continental-mark-v-09587fee473d4b07ac7f10d2a65b47c4
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 88,663 triangles (1.1 MB); traffic version 43,403 triangles (0.4 MB).
- **Notes:** The source has no steering wheel or interior behind its blacked-out glass; the driver is placed at a measured seat position.
- **Notes:** The download holds two copies side by side; only one is used.
- **Attribution:** this credit must remain with the distributed game.

### pontiac-firebird-1995.glb, pontiac-firebird-1995-lod1.glb

- **Asset:** Pontiac Firebird
- **Author:** Nieve5677 — https://sketchfab.com/niev
- **Source:** https://sketchfab.com/3d-models/pontiac-firebird-db88d4f071f44e6ba35bbdd984ee1b9e
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 148,240 triangles (0.7 MB); traffic version 74,576 triangles (0.6 MB).
- **Notes:** The source is untextured, so the paint takes any dealer colour; its number plate is removed.
- **Attribution:** this credit must remain with the distributed game.

### taxi-nyc-1980.glb, taxi-nyc-1980-lod1.glb

- **Asset:** Taxi NYC 1980
- **Author:** zhe_kan — https://sketchfab.com/zhe_kan
- **Source:** https://sketchfab.com/3d-models/taxi-nyc-1980-ebb975dca8c64417b9f7be517297f9ad
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 149,393 triangles (1.2 MB); traffic version 44,069 triangles (0.4 MB).
- **Notes:** Shown in the game under the model's own fictional "Majesta" badges; the steering wheel is assembled from loose rim and spoke pieces in the source interior.
- **Attribution:** this credit must remain with the distributed game.

### ford-mustang-hoonicorn-v2.glb

- **Asset:** Hoonicorn V2 Rigged Blender
- **Author:** RocketGT — https://sketchfab.com/RocketBunnyGT
- **Source:** https://sketchfab.com/3d-models/hoonicorn-v2-rigged-blender-6d357b4c3fec4cee932d94de83333b40
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 149,159 triangles (1.2 MB); never seen in traffic, so it has no traffic version.
- **Attribution:** this credit must remain with the distributed game.

### audi-etron-vision-gt-2018.glb

- **Asset:** 2018 | Audi E-tron Vision Gran Turismo
- **Author:** kevin (ケビン) — https://sketchfab.com/sohyalebret
- **Source:** https://sketchfab.com/3d-models/2018-audi-e-tron-vision-gran-turismo-2a9de0433cd94d5086f3dd0365b4a461
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 141,342 triangles (2.1 MB); never seen in traffic, so it has no traffic version.
- **Notes:** The source has no steering wheel; the driver is placed at a measured seat position.
- **Attribution:** this credit must remain with the distributed game.

### vw-golf-mk4-2001.glb

- **What:** the owner's red Volkswagen Golf Mk4 (three-door), the "My Golf" in the owner's garage.
- **Source:** supplied by the game's owner as their own model (a single fused, textured mesh); used at the owner's request.
- **Modifications:** the four wheels cut out of the fused mesh by position (`scripts/vehicles/prep_golf_mk4.py`, Mk4 three-door
  dimensions, 195/65 R15 tyres) so they spin and steer, with dark wheel-well drums behind them; scaled to the Mk4's 4.149 m
  length. `scripts/vehicles/detail_golf_mk4_rear.py` then adds a stock Mk4 GTI's rear end, modelled here: tail lamps with
  clear reverse sections (they light with the brakes), a body-coloured bumper over a black valance, a blank plate, chrome
  roundel, GTI and VR6 badges and the tailgate handle, and tints the glass dark. Built by `scripts/vehicles/import_car.py`
  (84k triangles, one 1024 px WebP texture, Draco). The plate is left blank. Not used in traffic.

### ambulance-type3.glb, ambulance-type3-lod1.glb

- **Asset:** Ambulance prop_FBX
- **Author:** birdf5994 — https://sketchfab.com/birdf5994
- **Source:** https://sketchfab.com/3d-models/ambulance-prop-fbx-0d26c05579084f8cbf34667a39f380b6
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Contents:** 106,627 triangles (1.7 MB); traffic version 47,974 triangles (1.2 MB).
- **Notes:** the hospital's ambulance (`src/world/HospitalAmbulance.js`), never sold or driven. The upload
  arrived without the body's own texture, so the body is plain white; its decals, lamps and lettering are
  the model's own. Built by `scripts/vehicles/import_car.py` like the other cars.
- **Attribution:** this credit must remain with the distributed game.

## Authored town buildings (`buildings/`)

Placed by `src/world/HouseLots.js` and `src/world/AuthoredBuildings.js`; built reproducibly from
the downloaded originals by `scripts/buildings/import_building.py` (settings in
`scripts/buildings/building_configs.py`). Each GLB holds a near (`lod0`) and a distant (`lod1`)
version and carries its title, author, licence and source in its scene extras (`building.credit`)
and glTF `asset.copyright`. Per CC BY 4.0 these credits must stay with the distributed game; no
endorsement by the authors is implied.

Common modifications for the three houses: the source's landscaped plot is removed (terrain,
lawns and paving outside the house, distant and baked-in garden trees, photographic backdrops and
horizon cards) together with small interior decor (cups, vases, lamps, rugs, taps); the baked
lighting is kept as base colour but no longer emitted, so the game's sun and night lighting apply;
real glass transmission is replaced by blended glass; window jambs are decimated; meshes are joined
per material, coplanar faces merged, the ground floor moved to y = 0 with the street front on +Z;
textures resized from 2048 px to 1024 px WebP; Draco-compressed. The distant version is the same
model with interior faces removed and collapsed to about 4k triangles.

### onyx-gallery-house.glb

- **Asset:** "Onyx Gallery House - Baked"
- **Author:** Amirchyk — https://sketchfab.com/amirchyk
- **Source:** https://sketchfab.com/3d-models/onyx-gallery-house-baked-4eb89aadfdae4b049b7df87ff371b74e
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Original:** 11.8 MB GLB, 155 meshes, 76,382 triangles, 28 materials, 21 images (2048 px baked-light atlases).
- **Modifications:** as above, and the paved front path and terrace slab that ran out into the
  garden are removed. Result 12.8 × 14.0 m, 7.3 m tall; 38,360 + 3,998 (distant) triangles, 3 WebP
  textures, 0.51 MB.

### sable-atelier.glb

- **Asset:** "Sable Atelier - Baked"
- **Author:** Amirchyk — https://sketchfab.com/amirchyk
- **Source:** https://sketchfab.com/3d-models/sable-atelier-baked-d2022d1750a542d186a6518fb4624cdc
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Original:** 9.7 MB GLB, 84 meshes, 98,358 triangles, 26 materials, 15 images (2048 px atlases).
- **Modifications:** as above, and the furniture seen through the windows is collapsed to 30 % of its
  triangles. Result 12.8 × 12.7 m, 6.7 m tall; 26,818 + 3,512 triangles, 4 WebP textures, 0.48 MB.

### copperleaf-cottage.glb

- **Asset:** "Copperleaf Cottage - Baked"
- **Author:** Amirchyk — https://sketchfab.com/amirchyk
- **Source:** https://sketchfab.com/3d-models/copperleaf-cottage-baked-bc1b0a5c75d147c681bfdac406b953c6
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Original:** 19.0 MB GLB, 209 meshes, 151,456 triangles, 27 materials, 26 images (2048 px atlases).
- **Modifications:** as above; branches of the plot's maples baked into the house meshes are cut out
  by region and by loose-strip detection, and the distant version keeps the whole shell (its porch
  and lean-to sit inside the footprint). The baked atlas is dark on the back and sides where the
  source's light did not reach. Result 10.95 × 10.0 m, 9.3 m tall; 48,877 + 4,050 triangles,
  4 WebP textures, 0.60 MB.

### hospital.glb

- **Asset:** "Hospital enviroment prop" (original spelling)
- **Author:** Rodrigo Moraes — https://sketchfab.com/rodrigomoraes174
- **Source:** https://sketchfab.com/3d-models/hospital-enviroment-prop-a066eda0d51341fdaad081f04bae15cf
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Original:** 4.8 MB GLB (the supplied copy was 38,540 bytes short; the only data lost were the
  normals of the window-glass mesh, recomputed on import), 32 meshes, 92,444 triangles, 13 untextured
  "clay" materials.
- **Modifications:** the ground plane, site hoarding, container, rubble and the facade lettering (it
  names a real institution) are removed; the glazing gets a dark glass finish; joined per material,
  ground floor at y = 0, entrance front on +Z; Draco-compressed; distant version collapsed to
  19,994 triangles. Collision blocks, the forecourt and the entrance point are recorded in the
  extras. Result 95.8 × 62.8 m (main block 80 × 56.5 m), 15 m to the chapel cross; 62,382 +
  19,994 triangles, no textures, 0.55 MB. In Choctaw, which maps a clinic but no hospital, it stands
  on open land across NE 23rd Street from the clinic and is where a hospitalised player wakes.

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
