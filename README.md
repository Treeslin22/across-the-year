# 跨年 · Across the Year

> 雪地上，多了一行小小的脚印。

一款约三分钟的横向卷轴交互作品。你可以在春天摇落一树花，坐在雨里，也可以在年末的断崖前掉头，走回刚才的秋天。什么时候跨入 2027 年，由你决定。

[在线体验 · Play](https://across-the-year.wry-stork-9448.chatgpt.site)

A short, hand-controlled journey through 2026. Walk in either direction, linger under a tree, or sit at the edge of the year. The last leap is yours to make.

## 创作说明 · Vibe Coding

《跨年》是一款通过 **Vibe Coding** 创作的交互式网页作品。Treeslin22 负责创意构思、视觉方向和交互设计，代码由 OpenAI Codex 生成。

*Across the Year* is a **vibe-coded** interactive web experience. Treeslin22 shaped the concept, visual direction, and interaction design. OpenAI Codex generated the code.

## 怎么玩

推荐手机竖屏体验。首次操作后开启声音，右上角可以静音。

| 动作 | 触屏 | 键盘或鼠标 |
| --- | --- | --- |
| 行走 | 按住左右方向键 | ← / → 或 A / D |
| 奔跑 | 按住方向键并向外滑 | Shift 加方向键 |
| 坐下或起身 | 点坐姿键，或在小人身上下滑坐下 | ↓ 或 S |
| 抬头 | 在小人身上向上滑 | 按住小人向上拖动 |
| 欢呼或落泪 | 单击或双击小人 | 单击或双击小人 |
| 跳跃 | 点跳跃键 | 空格、↑ 或 W |

点击树枝、水面和夜空，看看它们会怎样回应你。走到断崖后，站起来面向右侧，主动跳跃即可跨年。

## 本地运行 · Run locally

下载并解压源码，直接用浏览器打开 `index.html`。也可以在仓库根目录运行以下命令。

```sh
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). No build step, package installation, external assets or API keys are needed. All scenery is drawn in Canvas 2D and the audio is synthesized using Web Audio.

## 代码地图

脚本按下表顺序载入，共用同一个浏览器全局作用域。修改时请保持载入顺序。

| 文件 | 内容 |
| --- | --- |
| `index.html` | 页面、触控按钮和字幕样式 |
| `world.js` | 地形、四季配色、纸纹和天气 |
| `sound.js` | 环境声与音符合成 |
| `play.js` | 移动、键盘与触控、时间推进和跨年判定 |
| `paint.js` | 山、海、树木、花草和断崖 |
| `gestures.js` | 手势、树木反馈、流星与字幕时间线 |
| `epilogue.js` | 跨年后的脚印与结束页 |
| `motion.js` | 人物动作、粒子和逐帧渲染 |

## 修改后怎么检查

1. 在竖屏下先走再跑，确认脚印字幕完整播放，回头时操作提示不会重复。
2. 分别点击裸树和花树，确认只有花树会落花。检查坐姿、仰望、欢呼和落泪。
3. 在断崖前持续向右走，确认不会自动跨年。坐下后应垂腿，起身后可折返。
4. 主动跳过断崖，确认烟花后只出现一枚脚印，结束页不能继续行走。「再走一次」应回到冬晨。

## 使用许可 · License

本项目采用 [PolyForm Noncommercial 1.0.0](LICENSE)。欢迎在许可范围内学习、修改和分享。分发时请保留许可文本或许可链接及必要声明。商业用途请先联系仓库所有者，另行取得授权。具体许可范围（包括对教育机构等组织的规定）以 LICENSE 为准。

Source available under the [PolyForm Noncommercial License 1.0.0](LICENSE). For commercial licensing inquiries, contact the repository owner.
