# File Tree Filter

## Usage

File Tree Filter is an Obsidian file explorer filter plugin. It adds a filter
input below the native file explorer and shows a temporary filtered tree while
searching.

### Installation

Clone this repository into your vault plugin folder:

```bash
cd Vault/.obsidian/plugins
git clone https://github.com/your-name/obsidian-file-tree-filter.git obsidian-file-tree-filter
```

Then open Obsidian and enable **File Tree Filter** in **Settings -> Community
plugins**.

The repository includes `main.js`, `manifest.json`, and `styles.css`, so users
do not need to build it before enabling the plugin.

### Filtering

Type in the filter box below the file explorer. The plugin shows matching files
and folders, including their folder chain up to the vault root.

Supported matching:

- File and folder name matching
- Whitespace-insensitive matching
- Chinese full pinyin matching, such as `知识管理` -> `zhishiguanli`
- Chinese pinyin initials matching, such as `知识管理` -> `zsgl`

Clicking a file opens it in a new tab. Clicking a folder clears the filter and
focuses that folder in the native file explorer.

## Development

Install dependencies:

```bash
npm install
```

Build the plugin:

```bash
npm run build
```

To test locally, copy these runtime files to your vault plugin folder:

```text
main.js
manifest.json
styles.css
```

---

# File Tree Filter 中文说明

## 使用

File Tree Filter 是一个 Obsidian 文件列表过滤插件。它会在原生文件列表下方
增加一个过滤输入框；输入内容后，插件会临时隐藏原生文件列表，并在同一面板中
显示过滤后的树状结果。

### 安装

将本仓库克隆到你的库插件目录：

```bash
cd Vault/.obsidian/plugins
git clone https://github.com/your-name/obsidian-file-tree-filter.git obsidian-file-tree-filter
```

然后打开 Obsidian，在 **设置 -> 第三方插件** 中启用 **File Tree Filter**。

仓库已经包含 `main.js`、`manifest.json` 和 `styles.css`，所以普通用户克隆后
不需要构建即可启用。

### 过滤

在文件列表下方的过滤框中输入内容。插件会显示匹配到的文件和文件夹，并保留
从匹配节点一直到库根目录的树状上级。

支持的匹配方式：

- 文件名和文件夹名匹配
- 忽略空白字符匹配
- 中文全拼匹配，例如 `知识管理` -> `zhishiguanli`
- 中文拼音首字母匹配，例如 `知识管理` -> `zsgl`

点击文件会在新标签页中打开。点击文件夹会清空过滤条件，并在 Obsidian 原生
文件列表中定位到对应文件夹。

## 开发

安装依赖：

```bash
npm install
```

构建插件：

```bash
npm run build
```

本地测试时，将以下运行文件复制到你的库插件目录：

```text
main.js
manifest.json
styles.css
```
