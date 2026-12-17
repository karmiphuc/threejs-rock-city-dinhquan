# Đá Ba Chồng • Định Quán, 1970–2026

Open **Da-Ba-Chong-1988.html** directly in a WebGL2 browser. The file name preserves the original launch path. Your walk starts on Quốc lộ 20 in **1988**. The years are interpretations of a changing street, with a fixed landmark and the same daylight. All artwork is procedural. No account, server, downloads, installation or internet connection are needed to play.

## Take the walk

- Drag to look. Hold the arrows to walk the road, or use W / S and A / D. The mouse wheel also moves along the road. Select QL20, Shoulder or Overlook with the buttons or keys 1–3. R returns to the opening camera and keeps the year. The route spans roughly 82 m. Overlook follows an elevated version of the route.
- Drag the slider or tap a dated stop. Use the step buttons or the bracket keys for a single year. With the slider focused, arrows step and Home / End jump to the endpoints. The bottom play button runs through the years and pauses. Space works from the canvas or slider. Play at 2026 restarts at 1970. Slower hardware holds a year longer so the sequence can show each step.
- Scrubbing stops a camera transition where it is. You can still look and walk. The upper motion button pauses the wind, birds, camera transitions and active playback. System reduced motion starts paused, with instant camera cuts. You can explicitly start a sequence of still years. H hides or restores controls and Escape restores them. The date and evidence label remain visible.
- The information button opens the place note, with additional year buttons and links. Only following a source link opens an online page. The dates describe the evidence for each interpretation. Reconstruction includes the cyclists and traffic, which are stationary scale figures.

## What the dates mean

The original QL20 camera faces back toward Dầu Giây in this interpretation. The stack appears on the right, consistent with the opposite direction to that described in [section IV.2 of the 2016 geological account](https://diamoitruong.com/2016/08/09/tiem-nang-dia-du-lich-khu-vuc-huyen-dinh-quan-tinh-dong-nai/). That account describes granodiorite. The mesh retains the approximate road-to-crown scale of 37 m from [Đồng Nai Library, page 15](https://books.thuviendongnai.gov.vn/greenstone3/library/sites/localsite/collect/books202/index/assoc/HASH8097.dir/doc.pdf#page=15). Height datums can differ. The camera and horizon are illustrative. Neither was registered to survey control. Hòn Dĩa and Đá Voi are separate formations.

| Evidence | What it informed |
| --- | --- |
| [Library archive, figure 32, PDF page 10](https://books.thuviendongnai.gov.vn/greenstone3/library/sites/localsite/collect/books/index/assoc/HASH62a7.dir/doc.pdf#page=10) and [1965 Định Quán sheet, 1:50,000](https://maparchive.vn/catalog/dinh-quan-l7014-6431-2) | Early scale and regional context. The warped map cannot place individual facades. |
| [Roger Knight, April 1970, Library of Congress, pp. 45–47](https://tile.loc.gov/storage-services/service/vhp/0840/084060/pd0004.pdf#page=45) | Paved road, low roof clusters on both sides, breaks toward rising ground, grass, a wall and bananas. The oblique view informs settlement scale. |
| [Đồng Nai register, section 23.2](https://dongnai.gov.vn/uploads/binhphuoc/news/2026_01/pl-phan-cap.pdf#page=9) | National scenic designation on 16 November 1988 under Decision 1288/VH-QĐ. The day is a documentary anchor. The stall, cart and route marker are imagined. |
| [Landsat 5, 9 January 1989](https://landsatlook.usgs.gov/stac-server/collections/landsat-c2l2-sr/items/LT05_L2SP_124052_19890109_20200916_02_T1_SR) and the 7 January 1994 sample | Regional vegetation and open land only. A 30 m pixel cannot establish individual roofs, boulders, lanes or tree positions. |
| [Báo Đồng Nai recollection, 2023](https://baodongnai.com.vn/dong-nai-cuoi-tuan/202308/325-nam-bien-hoa-dong-nai-dinh-quan-nui-da-rung-xanh-va-suoi-mat-3c3002e/) | Contrast between the paved highway and red rural roads through the 1990s. Dry earth at the edge is an artistic choice. |
| [ChieuTimViet, 11 June 2011](https://commons.wikimedia.org/wiki/File:Đá_ba_chồng_Định_Quán_-_panoramio.jpg) | Grass, supported leafy trees, an arched streetlight and weathered rock. The portrait frame leaves much of the street unseen. |
| [Government report on QL20](https://baochinhphu.vn/bo-sung-2-hang-muc-vao-du-an-cai-tao-ql-20-102186670.htm) | The regional upgrade opened on 28 April 2015. No local lane dimensions or construction date for the forecourt can be inferred from that event. |
| [MinhVN1863, 24 January 2025](https://commons.wikimedia.org/wiki/File:Đá_Ba_Chồng_in_Định_Quán.jpg) | Traffic, metal railings, power lines and streetlights, seen from the opposite approach. |
| [Nguyễn Tuấn, Người Lao Động, published 22 February 2026, especially photos 3 and 7](https://tuoitre.vn/nld/doc-la-da-ba-chong-196260222102417388.htm) | Open apron, exposed pale lower rock, dark runoff, painted curb and posts, scooters, cables and shop awnings opposite. This is the latest publication used for the street, with capture dates unconfirmed. The 1988 date follows the register above. |

Each year has a staged arrangement. Between references, timing, changes in paved width, paint, planted areas, buildings, road furniture and traffic are inferred. No annual survey or property histories are implied. Signs use generic wording. No personal locations, source photographs, satellite imagery or map tiles are included.

## Build and test offline

From a fresh extraction, run the following with Python 3.9 or later and its standard library.

```sh
python3 build.py
python3 package.py
```

The builder checks the hashes of the vendored files and baked light data, folds the two r187 modules into a local namespace and inlines all runtime code, tests, styles and the license. The expected HTML SHA-256 is `4aa3dd792ec71d9471523b54ee48afa7e3eb3ae595298f431dfbeec52df76ce7`. Packaging includes only reviewed source paths and checks that a clean extraction rebuilds the identical HTML.

1. Open the rebuilt HTML directly. Try both time controls and camera controls. Use the information panel to reach the additional reference years.
2. Open **tests/replay.html** from disk in desktop Chrome and keep it visible. The opt-in local frame loads the same entry point. It tests stack contacts, light samples, navigation, pause, time controls, five viewport sizes, WebGL errors and remote requests. It checks every integer year in both directions with the wind clock held at zero. It compares framebuffer fingerprints, geometry identity, visible intervals, generator state and camera pose. Pixel fingerprints are compared within a run. Rendering may differ across GPUs and fonts.
3. The replay also takes four 90-frame animated samples and nine stills, including matched views at 1970, 1988, 2011 and 2026. Software renderers can take several minutes. The saved canvas PNGs omit HTML controls. Choose **Save proof data**, save `capture.json` in the source folder and run `python3 tests/unpack.py capture.json proof`. This writes the exact PNG bytes with hashes and a validation report.
4. Run `python3 tests/scenarios.py` for isolated copies in `.local/`. The no-WebGL fixture should explain the graphics requirement. The reduced-motion fixture should start paused with instant viewpoint cuts. No system preferences are changed.

## Scene and lighting

The approach starts at 1.62 m. Each boulder has asymmetric rings and chipped radial relief. The lowest extends underground. Rays through generated triangles check the bearings. The same silhouettes, camera presets, sun, display curve and exposure are used across the timeline. Surface shaders add runoff, quartz, lichen, a damp band, asphalt wear and red aggregate.

`src/history.js` groups geometry into inclusive-start, exclusive-end intervals. `src/plants.js` and `src/village.js` build those groups once in a fixed order from seed 19881116. The road shader selects discrete surface profiles along the same alignment. Scrubbing selects existing meshes and contact marks. It never resamples the population. A change of visible casters refreshes direct shadows once, with cutout masks for leaves. Small wind movements use the fixed shadow. Paused idle frames skip rendering. The shaders combine linear light, rough GGX reflections on rock and road, one highlight curve and sRGB output.

`src/irradiance.bin` stores three normalized bytes for each of 68,052 rock vertices. The optional baker traces the same indexed rock and terrain over 256 directions, weighting the outward hemisphere by cosine. It stores open sky, sun reflected once and sky reflected once. Mean illumination per hit triangle, ground skylight and bounce color are approximations. Buildings and trees contribute direct shadows and ground contact only.

Normal builds read the checked-in data. Run `node bake.mjs --check` with Node 22.12 or later for an independent repeat. After changing the sun, rocks, terrain or the random sequence before land generation, run `node bake.mjs`, review the digest and update the lighting hash in `build.py`. Rebuild and update the HTML digest above. The baker uses the vendored Three.js core and Node built-ins.

## Source boundary

The [Reddit demonstration](https://www.reddit.com/r/threejs/comments/1ymgach/pushing_the_limits_of_my_browser/) described a further build awaiting release. Its [Golden Line starting point](https://github.com/StarKnightt/golden-line/tree/3b3b3eac3ef8036447c2bc3bcf071b3423df632e) is MIT © 2026 Prasenjit (StarKnightt). Inspiration was limited to a continuous landscape and a small set of composed cameras. **Zero starter code, assets or bundled pages were copied or run.**

The GitHub connector supplied the pinned files for inspection. The review covered LICENSE, package.json, pnpm-lock.yaml, index.html header and relevant portions of src/main.js, src/render/pipeline.js, src/camera/shots.js and src/ui/controls.js. The [pipeline](https://github.com/StarKnightt/golden-line/blob/3b3b3eac3ef8036447c2bc3bcf071b3423df632e/src/render/pipeline.js) uses TSL and explicitly throws on WebGL2 fallback. The shot logic depends on a train consist, and the [input layer](https://github.com/StarKnightt/golden-line/blob/3b3b3eac3ef8036447c2bc3bcf071b3423df632e/src/ui/controls.js) uses train speed and optional pointer lock. This viewer instead uses WebGL2 shaders, a bounded road camera and pointer capture. The starter pins Three 0.187.0, Vite 8.4.0, vite-plugin-singlefile 2.3.4 and Playwright 1.65.1. Its dev, build plus publish, check, perf and video scripts were never invoked. No hooks or package lifecycle scripts ran.

The only vendored runtime is [Three.js r187](https://github.com/mrdoob/three.js/tree/r187), MIT © 2010–2026 three.js authors, read from an existing local installation of 0.187.0. The two WebGL exports and verbatim license are under `vendor/`. The build includes the license in the HTML. All other files in the source archive were written for this project. Reference links are for research. No archive photography is bundled.
