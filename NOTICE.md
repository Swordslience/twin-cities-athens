# 第三方组件与素材许可 / 署名

## three.js

MIT License，Copyright © 2010-2024 three.js authors。
许可证全文见 `Three.js-LICENSE.txt`（构建时也会内联进三份单文件 HTML）。

## meshoptimizer

`meshopt_simplifier.mjs` 来自 meshoptimizer，MIT License，见 `Meshoptimizer-LICENSE.md`。

## 武装雅典娜雕像与柱头卷涡

按项目作者说明，`athena statue 3d model.glb` 由项目作者使用 Tripo 生成；雕像与卷涡柱头沿用作者提供的文件（网页版做了减面与贴图重采样，见 `assets/athena*.gz`、`assets/athena*.jpg`）。

对外分发或再发布前，请核对模型来源与 Tripo 的使用条款。

## 城内新树模型（2026-12-30 全城换树精修）

`assets/grove/` 下的橄榄与柏树模型来自第三方 CC0 素材：

- `italian-cypress-mature-*.glb`：tevy，CC0 1.0，<https://tevy.dev/models/italian-cypress-mature>
- `T02-olive-*.glb`：tevy，CC0 1.0，<https://tevy.dev/models/olive-tree>；橄榄形体重构方法来自 TreeGen（MIT，Copyright (c) 2026 SamG-Coder and contributors，见 `assets/grove/LICENSE`），<https://github.com/SamG-Coder/ProcThreeTree>

树形改造（根颈对齐、团簇平滑法线、alpha bleed 去黑边、暖橄榄调色与 WebP 重编码）为本项目修改；原始 CC0 模型版权归原作者。

## 其他

城市几何、地形、植被、建筑、人物与贴图由本项目工程生成（`assets/polis.gz` 等）；史料出处与建模依据见 `docs/建模依据与史料.md`。