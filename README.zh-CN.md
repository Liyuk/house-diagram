# `house-diagram`

**目标驱动的能力屋架构图编译器与独立 SVG 视觉校验器**

[![CI](https://github.com/Liyuk/house-diagram/actions/workflows/ci.yml/badge.svg)](https://github.com/Liyuk/house-diagram/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**在线零服务端演示工作台：** https://liyuk.github.io/house-diagram/

[English README](./README.md) · [竞争格局与定位分析](./docs/COMPETITIVE_LANDSCAPE.md) · [项目工程叙事](./docs/PROJECT_STORY.md)

`house-diagram` 将声明式的能力屋 YAML/JSON 规范确定性地编译为不依赖外部字体的桌面海报 SVG（支持 `1080px` 标准版与 `v2.0.0` `1440px` 高密架构海报版）、`375px` 移动端重排 SVG 以及标准 Mermaid `flowchart TB` 语义源码；同时提供无需浏览器 / Chromium 的独立视觉 SVG Linter，用来检测任意 SVG 中的文字溢出、盒体碰撞、CSS 选择器拼写错误和移动端缩微不可读问题。

![house-diagram v2.0.0 工作台编译 1440px 全球多业务域商业 OS 海报截图](docs/screenshots/hero.webp)

---

## 解决什么真实问题

1. **通用画图引擎会丢失“能力屋”的架构语义：** Mermaid、D2、LikeC4 擅长通用图连线，但不检查屋顶（`roof.goal`）是否只是重复标题、空侧栏（`leftRail`/`rightRail`）是否被强行凑对称、层次与模块是否超出可读上限，也不校验中英文双语版本的节点结构是否一致。
2. **手写与 AI 生成的 SVG 常把视觉缺陷悄悄带进线上文章：**
   - **卡片文字溢出**：中英文混排或包含东亚模糊宽度字符（`—`、`→`、`□`、`「」`）时，常见估算器会低估约 42% 宽度。
   - **CSS 选择器漂移**：如 `class="node-name-name"` 拼写错位却无 XML 报错，导致居中对齐和字号静默失效。
   - **`<img>` 外链字体陷阱**：`<style>` 中的 `@import url(...)` 在 `<img src="...svg">` 上下文中会被浏览器拦截。
   - **移动端缩微失真**：`960px–1440px` 宽的海报在 `375px` 手机屏缩放到 `0.26x–0.39x`，`9px–11px` 字号直接变成 `2.5–4px` 蚂蚁字。

---

## 五项核心能力

1. **双目标语义编译器（`src/dsl/`、`src/compiler/`）：**
   - 同时支持 **`standard`（`1080px`，`3–5` 层 × `2–5` 模块）** 与 **`v2.0.0` `poster`（`1440px`，`3–8` 层 × `2–8` 模块）** 高密度模式，并保持对 `v1.x` 规范 100% 向后兼容。
   - 校验屋顶“成果 + 张力”目标、自动省略空侧栏，并支持高密海报语义原语：`roof.metrics` KPI 徽标带、分段式侧栏（`rail.sections`）、层徽标/列数、子域分组（`groups`，每组 `1–4` 模块）、模块语义色调（`tone`：`info | warn | ok | accent`）、技术标签 `pills`、底对齐指标条 `meta`、不穿卡片的断杆层间数据流标签（`flowLabel`）与底部三大架构支柱（`bottomBar.pillars`）。
   - 支持同步输出 Mermaid `flowchart TB`（含嵌套 `subgraph G_<id>` 子域与带标注的跨层流向边），以及全部 **7** 套内置样例的 `zh`/`en` 双语结构等价校验（`house-diagram compare`）。
2. **独立视觉 SVG Linter + 一键修复为 YAML（`src/linter/`，零 Chromium 依赖）：** 独立解析 `<tspan>` 多行文本、准确计算 CJK + 东亚模糊宽度 + 拉丁字符宽度（含 `·` 短语原子换行与 `>= 1.14x` 粗体与等宽安全余量）、检测盒体与文字碰撞、拦截 `@import` / `<foreignObject>` / CSS 类名拼写错误 / 未定义 `url(#...)`、计算 Alpha 合成后的 WCAG 对比度，并支持 `--spec`（含 `groups` 与 `pills`）语义同步校验与 `extractHouseSpecFromSvg` / `house-diagram repair` 一键将任意缺陷 AI SVG 抢救为 0 错误可编译 `.house.yaml`。
3. **`375px` 移动端有效字号门禁 + `--mobile` 垂直重排：** 计算 `effectivePx = fontSize * (375 / viewBoxWidth)`（`< 7px` 报错、`< 9.5px` 警告），并用 `--mobile` / `--responsive` 将海报的侧栏、子域分组、KPI 徽标与底栏支柱安全重排为 `>= 10.5px` 有效字号的移动端阅读视图。
4. **零服务端全中英双语浏览器工作台（`docs/index.html`）：** 内置 **7** 套真实架构样例（包含旗舰 `1440px` 双语海报 `global-commerce-os` 与 `production-ai-agent-platform`，外加 5 套标准架构示例）且全部支持 100% 中英文双语切换（含工作台全界面中文化与 `?lang=zh|en`）、5 套通过 WCAG 对比度校验的主题、**`适应宽度 / 整页缩览 / 100% 原寸`**缩放切换、按规范密度自动切换的 **`高密海报 1440px` / Desktop `1080px`** 与 **Mobile `375px`（`.phone-bezel` 手机框）** 视图、同步 Mermaid 视图、“缺陷 AI SVG vs 编译洁净输出”交互式防重叠红框高亮对比，以及**一键转为可编译 House YAML**（`23 errors → 0 errors`）。
5. **可安装 Agent Skill（`skills/house-diagram/SKILL.md`）：** 支持 `npx skills add Liyuk/house-diagram`，把“先判断该不该画能力屋、先定语义骨架、0 error / 0 warning 才允许交付”固化为工作流。

![全中文界面与 1440px 全球多业务域商业 OS 中文能力屋海报预览](docs/screenshots/hero-zh.webp)

![缺陷 AI SVG 与洁净编译结果的对比高亮图](docs/screenshots/linter-comparison.webp)

![375px 移动端垂直重排预览（生产级 AI Agent 编排平台）](docs/screenshots/mobile-preview.webp)

---

## 快速开始

```bash
npm install -g house-diagram

# 生成内置示例规范（支持 1440px 高密海报示例 global-commerce-os）
house-diagram init architecture.house.yaml --example global-commerce-os

# 严格语义校验
house-diagram check architecture.house.yaml --strict

# 编译桌面海报 + 375px 移动端重排 + Mermaid + 自检
house-diagram compile architecture.house.yaml \
  -o out/architecture.svg \
  --responsive \
  --mermaid out/architecture.mmd \
  --lint \
  --strict

# 检测任意独立 SVG（LLM 生成或手写）
house-diagram lint examples/broken-ai-sample.svg --json

# 一键将缺陷 AI SVG 抢救为可编辑 House YAML 并编译为 0 错误 SVG
house-diagram repair examples/broken-ai-sample.svg \
  -o out/repaired.house.yaml \
  --compile out/repaired.svg \
  --responsive \
  --json

# 校验中英文双语规范结构等价性
house-diagram compare examples/global-commerce-os.zh.house.yaml examples/global-commerce-os.house.yaml
```

### 安装 AI 编程助手 Skill

```bash
npx skills add Liyuk/house-diagram
```

---

## 什么场景不该用 `house-diagram`

- **需要时序图、调用依赖图、决策流程图或状态机：** 请使用 **Mermaid**、**D2** 或 **PlantUML**。
- **需要从真实代码库/Terraform 自动同步 C4 或云基础设施拓扑：** 请使用 **LikeC4**、**Structurizr**、**Diagrams** 或 **Eraser**。
- **需要自由手绘白板或面向非技术文案的配图：** 请使用 **Excalidraw**、**Whimsical** 或 **Napkin AI**。
- **需要挂接 CMDB / KPI 数据的 40+ 项企业架构热力图：** 请使用专业 EA 工具（ArchiMate / LeanIX）。
- **没有结构边界论证的随笔、单次故障复盘或叙事文章：** 只写文字即可，不要为了“显得专业”强加一张架构图。

---

## 本地开发与贡献

```bash
npm ci
npm run typecheck
npm test             # 运行全部 29 项 Node 内置测试（tests/*.test.ts）
npm run build
npm run build:demo
npm run verify:bbox  # 使用真实 Chromium getBBox() 验证全部 28 份编译 SVG 与三端浏览器
npm pack --dry-run   # 检查 npm 发布包白名单内容
```

欢迎提交真实 AI 生成的缺陷 SVG 作为回归测试样例！请查看 [CONTRIBUTING.md](./CONTRIBUTING.md) 与 [Broken AI SVG Issue 模板](https://github.com/Liyuk/house-diagram/issues/new?template=broken-ai-svg.yml)；安全漏洞反馈请参考 [SECURITY.md](./SECURITY.md)。

## 开源协议

[MIT](./LICENSE)
