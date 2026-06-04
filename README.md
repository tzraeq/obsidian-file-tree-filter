# File Tree Filter

Obsidian file explorer filter plugin. It adds a filter input below the native
file explorer and shows a temporary filtered tree while searching.

## 使用

### 安装

Clone this repository into your vault plugin folder:

```bash
cd Vault/.obsidian/plugins
git clone https://github.com/your-name/obsidian-file-tree-filter.git obsidian-file-tree-filter
```

Then open Obsidian and enable **File Tree Filter** in **Settings -> Community
plugins**.

The repository includes `main.js`, `manifest.json`, and `styles.css`, so users
do not need to build it before enabling the plugin.

### 过滤

Type in the filter box below the file explorer. The plugin will show matching
files and folders, including their folder chain up to the vault root.

Supported matching:

- File and folder name matching
- Whitespace-insensitive matching
- Chinese full pinyin matching, such as `知识管理` -> `zhishiguanli`
- Chinese pinyin initials matching, such as `知识管理` -> `zsgl`

Clicking a file opens it in a new tab. Clicking a folder clears the filter and
focuses that folder in the native file explorer.

## 开发

Install dependencies:

```bash
npm install
```

Build the plugin:

```bash
npm run build
```

To test locally, copy the runtime files to your vault plugin folder:

```text
main.js
manifest.json
styles.css
```
