# Zotidian

[English](README.md) | 简体中文

一个用于在 [Obsidian](https://obsidian.md/) 仓库中为 [Zotero](https://www.zotero.org/) 7+ 文献创建与更新知识综合文献笔记的插件。

受 [`zotero-mdnotes`](https://github.com/argenos/zotero-mdnotes) 启发，Zotidian 坚持将 Zotero 导出的文献笔记与 Obsidian 笔记严格解耦：每次导出的 `<citationKey>.md` 与 `<citationKey>.base` 仅作为文献元数据与 [Obsidian Bases](https://help.obsidian.md/bases) 动态视图容器，因此随时从 Zotero 重新导出更新元数据都不会覆盖任何手写笔记。文献笔记本身不直接承载长篇正文，而是作为一个 **Hook（枢纽）**，在连接作者双链、标签与 `zotero://open-pdf` 原文的同时，自动收集库中所有与之相关的笔记；内置的知识综合维度（`Questions`、`Claims`、`Evidence`、`Remarks`、`Quotes`，以及书籍专属的 `Exercises`）则参考了 Joel Chan 的 [_Knowledge synthesis: A conceptual model and practical guide_](https://oasislab.pubpub.org/pub/54t0y9mk/release/3)。

[![Using Zotero Plugin Template](https://img.shields.io/badge/Using-Zotero%20Plugin%20Template-blue?style=flat-square&logo=github)](https://github.com/windingwind/zotero-plugin-template)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg?style=flat-square)](LICENSE)

---

## 功能特性

- **右键一键创建与更新**：在 Zotero 中选中单个或多个文献条目，右键点击**创建/更新 Obsidian 笔记**即可创建或刷新对应的 `.md` 与 `.base` 文件（默认以 `citationKey` 命名，缺失时回退为 `ZoteroItem-<key>`；强烈建议安装 [Better BibTeX for Zotero](https://retorque.re/zotero-better-bibtex/) 插件以自动生成和管理 `citationKey`）。
- **元数据与 Obsidian Base 视图容器**：导出规范化的 YAML frontmatter（`[[Author]]` 双链、按条目类型映射的发表载体字段、`date`、`DOI`、`URL`、`tags` 及个人/群组库 `zotero://open-pdf` 链接），并内嵌 `.base` 知识综合视图。
- **首选项设置面板**：在 **Zotero 设置 → Zotidian** 中配置文献笔记默认目录（`vaultPath`）、可选的 `.base` 存放目录或相对子目录（`basePath`，如 `bases`），以及是否每次导出都询问目标目录（`alwaysAskFolder`）。

## 关联笔记至 Base 视图

渲染 `.base` 视图需要 **Obsidian 1.9+** 并启用核心插件 **Bases**。Obsidian 仓库中的任意笔记只要在 YAML frontmatter 中包含以下属性，就会自动汇总至对应文献笔记的内嵌视图中：

- `source`：`"[[<citationKey>]]"`——指向导出文献笔记的单值双链（按 `source == link("<citationKey>")` 匹配）。
- `knowledge-synthesis-level`：`"question"`、`"claim"`、`"evidence"`、`"remark"`、`"quote"` 或 `"exercise"`（_仅书籍条目_）。
- `title`_（可选）_：用于在视图的 `Title` 列中展示，紧邻笔记链接列（`file.name`）。

## 安装方式

1. 前往 [GitHub Releases](https://github.com/zacharyflow/zotidian/releases) 下载最新版本的 `.xpi` 安装包。
2. 在 Zotero 中打开**工具 → 插件**（Tools → Plugins）。
3. 点击右上角齿轮图标，选择**从文件安装插件...**（Install Plugin From File...），选中下载好的 `.xpi` 文件完成安装。

## 本地开发

### 环境要求

- Node.js（推荐 LTS 版本）
- Zotero 7+

### 初始化

```bash
npm ci
```

复制 `.env.example` 为 `.env`，并填写本机 Zotero 可执行文件路径及开发用 Profile 路径：

```env
ZOTERO_PLUGIN_ZOTERO_BIN_PATH = /path/to/zotero
ZOTERO_PLUGIN_PROFILE_PATH = /path/to/profile
```

### 常用命令

| 命令                 | 说明                                     |
| -------------------- | ---------------------------------------- |
| `npm start`          | 启动本地开发调试（支持热重载）           |
| `npm run build`      | 构建插件并执行 TypeScript 类型检查       |
| `npm run lint:check` | 检查代码格式（Prettier）与规范（ESLint） |
| `npm run lint:fix`   | 自动修复格式与规范问题                   |

## 致谢

- [`zotero-mdnotes`](https://github.com/argenos/zotero-mdnotes)——启发了 Zotero 导出与 Obsidian 笔记严格解耦的设计理念。
- Joel Chan，[_Knowledge synthesis: A conceptual model and practical guide_](https://oasislab.pubpub.org/pub/54t0y9mk/release/3)——启发了知识综合的原子维度设计。
- [`zotero-plugin-template`](https://github.com/windingwind/zotero-plugin-template)——提供了 Zotero 7+ 插件开发脚手架与构建工具链。

## 开源协议

基于 [AGPL-3.0-or-later](LICENSE) 开源协议发布。
