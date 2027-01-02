# Athens, c. 400 BCE · A Real-Time 3D Classroom

**Walk the Acropolis and the ancient city below it in WebGL2 — 38 guided viewpoints plus 7 close-ups, three quality tiers, and single-file offline builds for the classroom.**

**Live demo:** [Athens · Acropolis & Lower City](https://g2510.pages.dev/history/twin-cities/athens/) · [Full book hub](https://g2510.pages.dev/history/twin-cities/) · [Unified showcase](https://g2510.pages.dev/history/twin-cities/showcase/)

**Offline downloads:** [Ultra HTML · 69.5 MB](out/双城纪_雅典篇_R10.1.html) · [HD Textures HTML · 69.1 MB](out/双城纪_雅典篇_R10.1_贴图高清版.html) · [Lite HTML · 53.7 MB](out/双城纪_雅典篇_R10.1_轻量版.html) · [Offline classroom gallery · 24.1 MB](out/雅典_离线课堂图册_R10.1.html) · [Classroom entry](out/00_雅典_R10.1_课堂入口.html)

**Companion projects:** [Twin Cities · Beijing & Rome](https://github.com/Swordslience/twin-cities) · [Wanjia Lights · 37 vernacular dwellings](https://github.com/Swordslience/wanjia-villages) · [中文说明](README.zh-CN.md)

<table>
  <tr>
    <td width="50%"><img src="docs/readme/01_acropolis_ultra.webp" alt="Acropolis of Athens with the Parthenon — real-time render, Ultra tier" width="100%"><br><sub><b>Acropolis from above</b> — Parthenon, Propylaea and the city below in the Ultra tier.</sub></td>
    <td width="50%"><img src="docs/readme/02_parthenon_hd.webp" alt="Parthenon colonnade — real-time render, HD Textures tier" width="100%"><br><sub><b>Parthenon</b> — peristyle, entablature and pediment in the HD Textures tier.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/readme/03_athena_statue.webp" alt="Armed Athena statue and explanation card — real-time render" width="100%"><br><sub><b>Armed Athena</b> — statue, offering statues and an in-context explanation card.</sub></td>
    <td width="50%"><img src="docs/readme/04_acropolis_overview.webp" alt="Panoramic overview of the Acropolis and ancient Athens" width="100%"><br><sub><b>Sanctuary and city</b> — Acropolis plateau, slopes and the urban fabric of c. 400 BCE.</sub></td>
  </tr>
</table>

## Overview

This is a browser-based 3D reconstruction of Athens around **400 BCE**, designed for secondary-school history classrooms (Chinese high-school history, selective compulsory book 2, lesson 10). Start on the Acropolis with the Parthenon, the Propylaea and the armed Athena, then walk down through the Ancient Agora, the spring house, the Theatre of Dionysus, houses and lanes. **38 main viewpoints and 7 close-ups** each carry explanatory text; the “读图 / Read the map” mode links a textbook-style city plan directly to scenes.

The app is pure static HTML/JavaScript with no backend. It runs entirely offline in modern desktop browsers, offers three quality tiers for different hardware, and includes a separate offline classroom gallery. All three tiers are self-contained single-file HTML builds that open with a double-click.

## Three quality tiers

| Tier | Single-file size | Internal render (idle) | Ground-map edge | Notes |
|---|---:|---|---:|---|
| **Ultra** `双城纪_雅典篇_R10.1.html` | 69.5 MB | 2880 × 1620 | 3072 px | Full geometry: 429,998 triangles at the armed Athena view; dynamic reflections and refraction. |
| **HD Textures** `..._贴图高清版.html` | 69.1 MB | 1920 × 1080 | 2048 px | Same full 429,998-triangle statue geometry, textures decoded on demand; designed for clarity on classroom projectors. |
| **Lite** `..._轻量版.html` | 53.7 MB | 1461 × 822 | 1024 px | Simplified geometry (46,500 triangles at Athena), simplified reflections and dynamic ripples; fastest start. |

Local benchmark reference (RTX 2060 SUPER, 1920×1080, short rotation test): median 74 / 116 / 143 fps for Ultra / HD / Lite. These are single-run desktop figures, not a guarantee for integrated GPUs or phones; see [R10.1_复测记录.md](R10.1_复测记录.md) for the full record.

## What is inside

- **Acropolis & lower city** — Parthenon, Propylaea, Temple of Athena Nike, Erechtheion area, Armed Athena, Ancient Agora, spring house, Theatre of Dionysus, workshops, houses, streets and city walls.
- **Guided teaching tools** — 38 explained viewpoints, 7 close-ups, textbook-style plan hotspots, cutaway/inspection views and an image/scroll reader.
- **Day/night lighting, free exploration and classroom framing** — built for projection and for students exploring on their own.
- **Offline first** — the `out/` folder contains ready-to-run single-file HTML builds and an offline gallery; no server or network is required.
- **Open, reproducible build** — `build.cjs` rebuilds the three single-file builds; `verify.cjs`, `entry-test.cjs` and `bench.cjs` provide regression and performance checks.

## Offline builds in `out/`

| File | Purpose |
|---|---|
| [`out/00_雅典_R10.1_课堂入口.html`](out/00_雅典_R10.1_课堂入口.html) | Classroom launcher and entry page (1.7 MB). |
| [`out/双城纪_雅典篇_R10.1.html`](out/双城纪_雅典篇_R10.1.html) | Ultra tier, 69.5 MB, single-file offline. |
| [`out/双城纪_雅典篇_R10.1_贴图高清版.html`](out/双城纪_雅典篇_R10.1_贴图高清版.html) | HD Textures tier, 69.1 MB, single-file offline. |
| [`out/双城纪_雅典篇_R10.1_轻量版.html`](out/双城纪_雅典篇_R10.1_轻量版.html) | Lite tier, 53.7 MB, single-file offline. |
| [`out/雅典_离线课堂图册_R10.1.html`](out/雅典_离线课堂图册_R10.1.html) | Offline classroom gallery, 24.1 MB. |

On GitHub, open a file’s page and use **Raw / Download** to save it locally, or clone the repository. All files in `out/` are self-contained and can be placed on a USB drive.

## Repository map

```text
out/                  Finished single-file HTML builds and offline classroom entry/gallery
src/                  Source modules and scene definitions
assets/               Models, textures, trees (assets/grove/) and shared assets
docs/                 Modeling basis, historical notes, screenshots and verification records
build.cjs             Build script for the three single-file HTML builds
verify.cjs            Regression verification scripts
bench.cjs             Local benchmark script
review/               Review records
```

## Rebuild and verify

Requirements: Node.js and the dependencies in `package.json` / `package-lock.json`.

```bash
npm ci
node build.cjs
node verify.cjs
```

Full Chinese notes, tier history and verification details are in [README.zh-CN.md](README.zh-CN.md).

## License & third-party assets

- **Original code, documentation and original procedural models** are released under the [MIT License](LICENSE).
- **Third-party components and assets** remain under their own licenses — see [NOTICE.md](NOTICE.md):
  - three.js — MIT (see `Three.js-LICENSE.txt`).
  - meshoptimizer — MIT (see `Meshoptimizer-LICENSE.md`).
  - Olive and cypress tree models in `assets/grove/` — **CC0 1.0** by tevy (`tevy.dev`), with tree-generation work from **TreeGen** (MIT, Copyright © 2026 SamG-Coder and contributors). Modified for this project.
  - Armed Athena statue and volute capital — based on `athena statue 3d model.glb` generated by the project author using **Tripo**; check Tripo’s usage terms before commercial redistribution.
  - City geometry, terrain, buildings, people and most textures were generated by this project; historical modeling notes are in `docs/建模依据与史料.md`.

## Topics

`threejs` · `webgl` · `ancient-athens` · `ancient-greece` · `acropolis` · `parthenon` · `3d-reconstruction` · `digital-humanities` · `cultural-heritage` · `education` · `history-education` · `offline-web-app`
