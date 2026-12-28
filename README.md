# Zotidian

English | [简体中文](README.zh-CN.md)

A [Zotero](https://www.zotero.org/) 7+ plugin for creating and updating knowledge-synthesis literature notes in an [Obsidian](https://obsidian.md/) vault.

Inspired by [`zotero-mdnotes`](https://github.com/argenos/zotero-mdnotes), Zotidian keeps Zotero exports strictly decoupled from Obsidian notes: each exported pair (`<citationKey>.md` and `<citationKey>.base`) serves purely as a bibliographic metadata and [Obsidian Bases](https://help.obsidian.md/bases) view container, so re-exporting updated metadata from Zotero never overwrites handwritten notes in Obsidian. Rather than storing prose inside the exported file, the literature note acts as a central **hook** linking authors, tags, and `zotero://open-pdf` attachments while dynamically collecting every related note in your vault. Its built-in synthesis views (`Questions`, `Claims`, `Evidence`, `Remarks`, `Quotes`, plus `Exercises` for books) draw inspiration from Joel Chan's [_Knowledge synthesis: A conceptual model and practical guide_](https://oasislab.pubpub.org/pub/54t0y9mk/release/3).

[![Using Zotero Plugin Template](https://img.shields.io/badge/Using-Zotero%20Plugin%20Template-blue?style=flat-square&logo=github)](https://github.com/windingwind/zotero-plugin-template)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg?style=flat-square)](LICENSE)

---

## Features

- **One-click create/update**: Select one or more items in Zotero and right-click **Create/Update Obsidian Note(s)** to create or refresh their `.md` and `.base` files (named after `citationKey`, falling back to `ZoteroItem-<key>`; installing [Better BibTeX for Zotero](https://retorque.re/zotero-better-bibtex/) is strongly recommended to generate and manage citation keys).
- **Metadata & Obsidian Base containers**: Exports normalized YAML frontmatter (`[[Author]]` wikilinks, item-type venue fields, `date`, `DOI`, `URL`, `tags`, and personal/group `zotero://open-pdf` links) paired with embedded `.base` synthesis views.
- **Preferences pane**: Configure the default literature notes folder (`vaultPath`), an optional `.base` folder or relative subfolder (`basePath`, e.g., `bases`), and whether to prompt for the target folder on each export (`alwaysAskFolder`) in **Zotero Settings → Zotidian**.

## Linking Notes to Base Views

Rendering `.base` views requires **Obsidian 1.9+** with the core **Bases** plugin enabled. Any note in your Obsidian vault automatically appears in a literature note's embedded views when its YAML frontmatter includes:

- `source`: `"[[<citationKey>]]"` — single wikilink pointing to the exported literature note (matched via `source == link("<citationKey>")`).
- `knowledge-synthesis-level`: `"question"`, `"claim"`, `"evidence"`, `"remark"`, `"quote"`, or `"exercise"` (_Book items only_).
- `title` _(optional)_: Displayed in the `Title` column alongside the note link (`file.name`).

## Installation

1. Download the latest `.xpi` file from [GitHub Releases](https://github.com/zacharyflow/zotidian/releases).
2. In Zotero, open **Tools → Plugins**.
3. Click the gear icon in the top-right corner, select **Install Plugin From File...**, and choose the downloaded `.xpi` file.

## Development

### Prerequisites

- Node.js (LTS recommended)
- Zotero 7+

### Setup

```bash
npm ci
```

Copy `.env.example` to `.env` and fill in your local Zotero executable path and development profile path:

```env
ZOTERO_PLUGIN_ZOTERO_BIN_PATH = /path/to/zotero
ZOTERO_PLUGIN_PROFILE_PATH = /path/to/profile
```

### Common Commands

| Command              | Description                                         |
| -------------------- | --------------------------------------------------- |
| `npm start`          | Start Zotero in development mode with live reload   |
| `npm run build`      | Build the plugin and run TypeScript type-checking   |
| `npm run lint:check` | Check formatting (Prettier) and lint rules (ESLint) |
| `npm run lint:fix`   | Auto-fix formatting and lint issues                 |

## Acknowledgements

- [`zotero-mdnotes`](https://github.com/argenos/zotero-mdnotes) — inspiration for decoupling Zotero exports from Obsidian notes.
- Joel Chan, [_Knowledge synthesis: A conceptual model and practical guide_](https://oasislab.pubpub.org/pub/54t0y9mk/release/3) — conceptual inspiration for the knowledge-synthesis dimensions.
- [`zotero-plugin-template`](https://github.com/windingwind/zotero-plugin-template) — Zotero 7+ plugin scaffolding and toolchain.

## License

Licensed under [AGPL-3.0-or-later](LICENSE).
