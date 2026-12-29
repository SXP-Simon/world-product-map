# World Map · `@penguinharness/world`

[线上版本](https://heliannuits.me/world-product-map/) · [World 核心仓库](https://github.com/Prism-Shadow/penguin-harness-im-connector) · [PenguinHarness 宿主](https://github.com/Prism-Shadow/penguin-harness) · [扩展与看板仓库](https://github.com/SXP-Simon/penguin-world-extensions)

面向人类开发者与 Coding Agent 的 `@penguinharness/world` 交互式架构与底层接口全览图：

- **构建期源码提取 + 断链校验**（`scripts/extract-world-atlas.mjs`）：直接扫描 `penguin-harness-im-connector` 源码生成 `data/atlas.json` 与一键「复制给 Agent」的 `data/world-for-agent.md`（统计 L0–L8 文件数/非测试代码行数/0 循环依赖、核心 TypeScript 接口定义与行号、19 个 `world_*` 工具、HTTP `/api/world/*` 路由、`penguin world` CLI、21 张 SQLite 表与 9 条风险分组安全默认值）。
- **少字、强图标、渐进披露**：首屏展示 6 平台官方矢量 Logo、常规单点 Bot 接入与 World 协作层的架构对比、4 步可交互状态机演练、交互式 SVG 拓扑图、自上而下 5 行 L0–L8 代码分层与 6 平台能力矩阵；详细签名、模块导出符号和源码行号收在右侧滑出抽屉与 `Ctrl+K` 全局检索中。

## 更新数据与本地预览

```bash
# 1. 从 World 主仓重新提取最新代码账本并校验断链
node scripts/extract-world-atlas.mjs --repo ../penguin-harness-im-connector

# 2. 运行自动化自检测试
node --test

# 3. 启动零依赖本地预览服务
node scripts/serve-local.mjs 4173
```

访问 `http://127.0.0.1:4173/`（支持深链例如 `http://127.0.0.1:4173/#inspect/layer/L4`）。
