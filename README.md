# Đá Ba Chồng • Định Quán, circa 1988

Build the self-contained HTML with `python3 build.py`, then open **Da-Ba-Chong-1988.html** directly in a WebGL2 browser. It runs locally. Drag to look, hold the up or down button to travel on the road, and tap QL20, Shoulder or Overlook for a new camera position. The curved arrow returns to the opening. Pause stops foliage, clouds and birds, and changes camera transitions to cuts. The scene follows the system reduced-motion preference.

The keyboard equivalents are W/S to move, A/D to turn, 1–3 for viewpoints, R to reset and H to hide or restore controls. Escape restores hidden controls. The information button opens the place note. The camera follows an approximately 82 m segment. The overhead view is an elevated interpretation of that route. The cyclists are static scale figures.

## Rebuild and replay

Use Python 3.9 or later with its standard library. From the unzipped source folder run

```sh
python3 build.py
```

The build checks the SHA-256 hashes of the three vendored files and the granite lighting data, folds r187's two named-export modules into a local namespace, and inlines the styles, viewer, scene and test probe. Its expected HTML digest is `d9f6bec86b450758542e003913e07c69ea8b2681e1aefceddbc8fedfa417446d`. No dependency installation, server, external fonts, reference photographs, or network access are needed. Replay PNGs use seed 19881116 and animation time zero. GPU, font and antialiasing differences may affect pixels.

1. Open the rebuilt page from disk. Drag and hold the movement buttons, try each view, then reset.
2. Open **tests/replay.html** from disk in desktop Chrome. The runner opens the same file with a local-only measurement fragment. Keep the tab visible. It checks geometry, rendered pixels, controls, camera movement, motion pause, five viewport sizes, runtime errors and remote requests. It checks that the capstone blocks direct sun on the middle rock, samples warm and shaded pixels, and exercises small-screen camera selection and reset. It records four animated 90-frame samples for QL20, Shoulder, portrait and landscape. Median and p95 are frame intervals in milliseconds. The fixed pixel ratios keep comparisons consistent. Ordinary use can lower resolution if frames run slowly.
3. Inspect the five image buttons. To retain results choose **Save proof data** and select `capture.json` in this folder. Run `python3 tests/unpack.py capture.json proof`. This decodes the original WebGL canvas PNG bytes and writes the measured data and their hashes. The browser controls are separate HTML, so the images contain only the scene.
4. For two isolated failure and accessibility cases, run `python3 tests/scenarios.py`. Open `.local/no-webgl.html` to see the no-context explanation and `.local/reduce.html` to verify a paused start and immediate cuts. These fixtures inject a local simulation into copies only. They leave browser and OS settings intact.

## How the scene was made

The road approach starts at 1.62 m. Each boulder has its own series of asymmetric rings, shaped with chipped radial relief. The lowest mass extends underground. The next two intersect slightly at their bearings. A ray through the generated triangles checks both contacts. The rock material combines runoff, mottling, mineral seams and lichen. The built scene uses procedural branches, cutout leaf sprays, articulated palm and banana fronds, vines, grass, basket bicycles, painted signs and timber stalls. A seeded generator keeps each build repeatable.

After the first local view, the foreground canopy was moved clear of the overhang, the shoulder camera was pulled back to retain the crown, and the far road was extended around a bend. The replay caught a late resize changing the landscape pixel ratio. The final test now checks each drawing buffer size. A separate headless Blender startup failed during Metal detection. The editable rock profiles are in `src/rocks.js`.

## Daylight and offline bake

The sun direction in `src/world.js` drives the sky, direct shading and a single startup shadow map. Leaves cast through their cutout masks. Shadows stay fixed as vegetation moves. The shaders combine light in linear RGB, use a rough dielectric GGX reflection on rock and road, and apply one highlight curve and sRGB encoding to both sky and surfaces. Output is standard dynamic range.

`src/irradiance.bin` stores three normalized bytes for each of 68,052 granite vertices. The optional baker traces the same indexed rocks and terrain with 256 directions over the sphere, weighting the outward hemisphere by the cosine. It records open sky, sun reflected once and sky reflected once. This separates deep joints from open undersides that face the same direction. The bake uses mean illumination per hit triangle, approximate ground skylight and one average bounce color. Trees and buildings contribute to direct shadows only. Other materials use approximate sky and ground fill.

Normal builds read the checked-in data. To verify the bake independently, run `node bake.mjs --check` with Node 22.12 or later. After changing the sun, rock positions, terrain or random sequence before land generation, run `node bake.mjs`, review the new digest and update the lighting hash in `build.py`. Rebuild and update the HTML digest above. The baker uses the included Three.js core and Node built-ins. It runs outside the viewer.

Run `python3 package.py` after building to assemble the source ZIP and verify that building from a fresh extraction produces byte-identical HTML.

## Evidence and interpretation

- [Đồng Nai register, section 23.2](https://dongnai.gov.vn/uploads/binhphuoc/news/2026_01/pl-phan-cap.pdf#page=9) lists the national scenic designation on 16 November 1988 under Decision 1288/VH-QĐ. [Đồng Nai Library, PDF page 15](https://books.thuviendongnai.gov.vn/greenstone3/library/sites/localsite/collect/books202/index/assoc/HASH8097.dir/doc.pdf#page=15) gives about 37 m above QL20.
- [Library archive, figure 32 on PDF page 10](https://books.thuviendongnai.gov.vn/greenstone3/library/sites/localsite/collect/books/index/assoc/HASH62a7.dir/doc.pdf#page=10) and a [modern approach photograph](https://mia.vn/media/uploads/blog-du-lich/da-ba-chong-01-1696261576.jpg) informed the silhouette and roadside scale. The [Báo Đồng Nai recollection](https://baodongnai.com.vn/dong-nai-cuoi-tuan/202308/325-nam-bien-hoa-dong-nai-dinh-quan-nui-da-rung-xanh-va-suoi-mat-3c3002e/) spans different years, including the 1990s. No images were redistributed.
- This is a creative reconstruction imagining a greener Định Quán. Vegetation, traffic, light, surface wear, shops and signage are illustrative. The pictured stack stands on its own. Hòn Dĩa and Đá Voi are separate formations.

## Source boundary

The [Reddit demonstration](https://www.reddit.com/r/threejs/comments/1ymgach/pushing_the_limits_of_my_browser/) described a further build awaiting release. Its [Golden Line starting point](https://github.com/StarKnightt/golden-line/tree/3b3b3eac3ef8036447c2bc3bcf071b3423df632e) is MIT © 2026 Prasenjit (StarKnightt). Inspiration was limited to a continuous landscape and a small set of composed cameras. **Zero starter code, assets or bundled pages were copied or run.**

The GitHub connector supplied the pinned files for inspection. The review covered LICENSE, package.json, pnpm-lock.yaml, index.html header and relevant portions of src/main.js, src/render/pipeline.js, src/camera/shots.js and src/ui/controls.js. The [pipeline](https://github.com/StarKnightt/golden-line/blob/3b3b3eac3ef8036447c2bc3bcf071b3423df632e/src/render/pipeline.js) uses TSL and explicitly throws on WebGL2 fallback. The shot logic depends on a train consist, and the [input layer](https://github.com/StarKnightt/golden-line/blob/3b3b3eac3ef8036447c2bc3bcf071b3423df632e/src/ui/controls.js) uses train speed and optional pointer lock. This viewer instead uses WebGL2 shaders, a bounded road camera and pointer capture. The starter pins Three 0.187.0, Vite 8.4.0, vite-plugin-singlefile 2.3.4 and Playwright 1.65.1. Its dev, build plus publish, check, perf and video scripts were never invoked. No hooks or package lifecycle scripts ran.

The only vendored runtime is [Three.js r187](https://github.com/mrdoob/three.js/tree/r187), MIT © 2010–2026 three.js authors, read from an existing local installation of 0.187.0. The two WebGL exports and verbatim license are under `vendor/`. The build includes the license in the HTML. All other files in the source archive were written for this project. Reference links are for research; no archive photography is bundled.
