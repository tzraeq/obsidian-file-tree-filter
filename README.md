# File Tree Filter

Adds a filter input below Obsidian's native file explorer. Type part of a file
or folder name to show a filtered tree of matching files and folders. Chinese
names can also be matched by full pinyin or pinyin initials.

When a file or folder matches, the plugin shows that item and its folder chain
up to the vault root. While filtering, the native file explorer is hidden and a
temporary filtered tree is rendered in the same panel.

## Build

```bash
npm install
npm run build
```

Copy `main.js`, `manifest.json`, and `styles.css` to an Obsidian plugin folder,
for example:

```text
Vault/.obsidian/plugins/file-tree-filter/
```

Then enable **File Tree Filter** in Obsidian.
