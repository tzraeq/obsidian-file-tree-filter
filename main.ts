import {
  getAllTags,
  Plugin,
  SearchComponent,
  TAbstractFile,
  TFile,
  TFolder
} from "obsidian";
import { pinyin } from "pinyin-pro";
import { t } from "./i18n";

const FILE_EXPLORER_VIEW_TYPE = "file-explorer";
const WRAPPER_CLASS = "file-tree-filter";
const RESULTS_CLASS = "file-tree-filter-results";
const NAV_CLASS = "file-tree-filter-nav";
const FILTERING_CLASS = "file-tree-filter-active";
const MATCH_CLASS = "file-tree-filter-match";
const TARGET_FLASH_CLASS = "file-tree-filter-target-flash";

type NodeType = "folder" | "file";
type QueryMode = "name" | "tag";

interface ParsedQuery {
  mode: QueryMode;
  text: string;
}

interface ExplorerState {
  contentEl: HTMLElement;
  navEl: HTMLElement;
  wrapperEl: HTMLElement;
  resultsEl: HTMLElement;
  searchComponent: SearchComponent;
  inputEl: HTMLInputElement;
  query: string;
  inputTimer: number | null;
  disposed: boolean;
}

interface FilterNode {
  path: string;
  name: string;
  type: NodeType;
  file: TAbstractFile;
  matched: boolean;
  children: FilterNode[];
  parent: FilterNode | null;
}

interface FilteredTree {
  root: FilterNode;
  matchCount: number;
}

type NativeFileItem = {
  el?: Element;
  containerEl?: Element;
  selfEl?: Element;
  setCollapsed?: (collapsed: boolean) => unknown | Promise<unknown>;
  setCollapse?: (collapsed: boolean) => unknown | Promise<unknown>;
  setState?: (state: { collapsed: boolean }) => unknown | Promise<unknown>;
};

type FileExplorerView = {
  containerEl?: HTMLElement;
  fileItems?: Record<string, NativeFileItem>;
  revealInFolder?: (file: TAbstractFile) => unknown | Promise<unknown>;
  revealFile?: (file: TAbstractFile) => unknown | Promise<unknown>;
  setSelection?: (file: TAbstractFile) => unknown | Promise<unknown>;
};

export default class FileTreeFilterPlugin extends Plugin {
  private states = new Map<HTMLElement, ExplorerState>();
  private mountTimer: number | null = null;
  private statusBarEl: HTMLElement | null = null;
  private searchKeyCache = new Map<string, string[]>();

  async onload() {
    this.statusBarEl = this.addStatusBarItem();
    this.statusBarEl.setText("FTF");
    this.statusBarEl.setAttribute("aria-label", t("statusLoaded"));

    this.registerEvent(
      this.app.workspace.on("layout-change", () => this.scheduleMountAll(100))
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", () =>
        this.scheduleMountAll(100)
      )
    );
    this.registerEvent(
      this.app.vault.on("create", () => this.refreshActiveFilters())
    );
    this.registerEvent(
      this.app.vault.on("delete", () => this.refreshActiveFilters())
    );
    this.registerEvent(
      this.app.vault.on("rename", () => this.refreshActiveFilters())
    );
    this.registerEvent(
      this.app.metadataCache.on("changed", () => this.refreshActiveFilters())
    );

    this.mountAfterLayout();

    for (const delay of [0, 400, 1200, 2500, 5000]) {
      const timer = window.setTimeout(() => this.mountAll(), delay);
      this.register(() => window.clearTimeout(timer));
    }

    const interval = window.setInterval(() => this.mountAll(), 2000);
    this.register(() => window.clearInterval(interval));
  }

  onunload() {
    if (this.mountTimer !== null) {
      window.clearTimeout(this.mountTimer);
      this.mountTimer = null;
    }

    for (const state of this.states.values()) {
      this.disposeState(state);
    }

    this.states.clear();
    this.statusBarEl?.remove();
    this.statusBarEl = null;
  }

  private mountAfterLayout() {
    if (typeof this.app.workspace.onLayoutReady === "function") {
      this.app.workspace.onLayoutReady(() => this.mountAll());
    } else {
      this.scheduleMountAll(500);
    }
  }

  private scheduleMountAll(delay = 100) {
    if (this.mountTimer !== null) {
      window.clearTimeout(this.mountTimer);
    }

    this.mountTimer = window.setTimeout(() => this.mountAll(), delay);
  }

  private mountAll() {
    const navs = this.findFileExplorerNavs();
    const liveNavEls = new Set(navs);

    for (const navEl of navs) {
      if (!this.states.has(navEl)) {
        this.mountFilter(navEl);
      }
    }

    for (const [navEl, state] of this.states.entries()) {
      if (!liveNavEls.has(navEl) || !document.body.contains(navEl)) {
        this.disposeState(state);
        this.states.delete(navEl);
      }
    }
  }

  private findFileExplorerNavs() {
    const navs: HTMLElement[] = [];
    const seen = new Set<HTMLElement>();

    const add = (navEl: HTMLElement | null | undefined) => {
      if (!navEl || seen.has(navEl)) {
        return;
      }

      seen.add(navEl);
      navs.push(navEl);
    };

    for (const leaf of this.app.workspace.getLeavesOfType(
      FILE_EXPLORER_VIEW_TYPE
    )) {
      const view = leaf.view as FileExplorerView;
      add(view.containerEl?.querySelector<HTMLElement>(".nav-files-container"));
    }

    for (const navEl of Array.from(
      document.querySelectorAll<HTMLElement>(
        '.workspace-leaf-content[data-type="file-explorer"] .nav-files-container'
      )
    )) {
      add(navEl);
    }

    for (const navEl of Array.from(
      document.querySelectorAll<HTMLElement>(".nav-files-container")
    )) {
      const leafContentEl = navEl.closest(
        ".workspace-leaf-content"
      ) as HTMLElement | null;
      const type = leafContentEl?.getAttribute("data-type");

      if (type && type !== FILE_EXPLORER_VIEW_TYPE) {
        continue;
      }

      if (
        type === FILE_EXPLORER_VIEW_TYPE ||
        navEl.querySelector(
          ".nav-file-title[data-path], .nav-folder-title[data-path]"
        )
      ) {
        add(navEl);
      }
    }

    return navs;
  }

  private mountFilter(navEl: HTMLElement) {
    const contentEl =
      navEl.closest<HTMLElement>(".view-content") ??
      navEl.parentElement ??
      navEl;
    contentEl.style.setProperty(
      "--file-tree-filter-nav-top",
      `${navEl.offsetTop || 0}px`
    );

    for (const oldEl of Array.from(
      contentEl.querySelectorAll<HTMLElement>(
        `:scope > .${WRAPPER_CLASS}, :scope > .${RESULTS_CLASS}`
      )
    )) {
      oldEl.remove();
    }

    const wrapperEl = document.createElement("div");
    wrapperEl.className = WRAPPER_CLASS;

    const searchComponent = new SearchComponent(wrapperEl);
    searchComponent.setPlaceholder(t("searchPlaceholder"));
    searchComponent.inputEl.classList.add("file-tree-filter-input");
    searchComponent.inputEl.parentElement?.classList.add(
      "file-tree-filter-search",
      "global-search-input-container"
    );
    searchComponent.inputEl.setAttribute("aria-label", t("searchAriaLabel"));
    searchComponent.clearButtonEl.setAttribute(
      "aria-label",
      t("clearSearchAriaLabel")
    );

    const inputEl = searchComponent.inputEl;

    const resultsEl = document.createElement("div");
    resultsEl.className = RESULTS_CLASS;
    resultsEl.setAttribute("aria-label", t("resultsAriaLabel"));

    contentEl.append(wrapperEl, resultsEl);
    contentEl.classList.add(NAV_CLASS);

    const state: ExplorerState = {
      contentEl,
      navEl,
      wrapperEl,
      resultsEl,
      searchComponent,
      inputEl,
      query: "",
      inputTimer: null,
      disposed: false
    };

    searchComponent.onChange((value) => {
      if (state.inputTimer !== null) {
        window.clearTimeout(state.inputTimer);
      }

      state.inputTimer = window.setTimeout(() => {
        this.setQuery(state, value);
      }, 90);
    });

    this.registerDomEvent(inputEl, "keydown", (event) => {
      event.stopPropagation();

      if (event.key === "Escape") {
        event.preventDefault();
        this.resetFilter(state);
      }
    });
    this.registerDomEvent(inputEl, "keyup", (event) => event.stopPropagation());
    this.registerDomEvent(inputEl, "mousedown", (event) =>
      event.stopPropagation()
    );

    this.states.set(navEl, state);
  }

  private refreshActiveFilters() {
    this.searchKeyCache.clear();

    for (const state of this.states.values()) {
      if (state.query) {
        this.renderResults(state);
      }
    }
  }

  private setQuery(state: ExplorerState, rawQuery: string) {
    const query = this.normalizeText(rawQuery);

    if (query === state.query) {
      return;
    }

    state.query = query;

    if (!query) {
      state.contentEl.classList.remove(FILTERING_CLASS);
      state.resultsEl.empty();
      return;
    }

    state.contentEl.classList.add(FILTERING_CLASS);
    this.renderResults(state);
  }

  private resetFilter(state: ExplorerState, focusInput = false) {
    state.searchComponent.setValue("");
    this.setQuery(state, "");

    if (focusInput) {
      state.inputEl.focus();
    }
  }

  private renderResults(state: ExplorerState) {
    state.resultsEl.empty();

    const model = this.buildFilteredTree(state.query);

    if (model.matchCount === 0) {
      const emptyEl = document.createElement("div");
      emptyEl.className = "file-tree-filter-empty";
      emptyEl.setText(t("noMatches"));
      state.resultsEl.append(emptyEl);
      return;
    }

    const metaEl = document.createElement("div");
    metaEl.className = "file-tree-filter-meta";
    metaEl.setText(t("matchCount", { count: model.matchCount }));
    state.resultsEl.append(metaEl);

    const rootEl = document.createElement("div");
    rootEl.className = "tree-item nav-folder mod-root file-tree-filter-tree";
    state.resultsEl.append(rootEl);

    const childrenEl = document.createElement("div");
    childrenEl.className = "tree-item-children nav-folder-children";
    rootEl.append(childrenEl);

    for (const node of model.root.children) {
      this.renderNode(state, node, childrenEl);
    }
  }

  private buildFilteredTree(query: string): FilteredTree {
    const parsedQuery = this.parseQuery(query);
    const root = createNode({
      path: "",
      name: "",
      type: "folder",
      file: this.app.vault.getRoot(),
      matched: false
    });
    const byPath = new Map<string, FilterNode>([["", root]]);
    let matchCount = 0;

    for (const file of this.app.vault.getAllLoadedFiles()) {
      if (!file?.path || !file?.name) {
        continue;
      }

      const matched = this.matchesFile(file, parsedQuery);

      if (!matched) {
        continue;
      }

      matchCount++;
      const chain = getAncestry(file);
      let parentNode = root;

      for (const item of chain) {
        let node = byPath.get(item.path);

        if (!node) {
          node = createNode({
            path: item.path,
            name: item.name,
            type: item instanceof TFolder ? "folder" : "file",
            file: item,
            matched: false
          });
          byPath.set(item.path, node);
          parentNode.children.push(node);
          node.parent = parentNode;
        }

        if (item.path === file.path) {
          node.matched = true;
        }

        parentNode = node;
      }
    }

    sortNode(root);
    return { root, matchCount };
  }

  private renderNode(
    state: ExplorerState,
    node: FilterNode,
    parentEl: HTMLElement
  ) {
    const itemEl = document.createElement("div");
    itemEl.className = `tree-item nav-${node.type} file-tree-filter-${node.type}`;

    if (node.matched) {
      itemEl.classList.add(MATCH_CLASS);
    }

    const selfEl = document.createElement("div");
    selfEl.className = `tree-item-self is-clickable nav-${node.type}-title`;
    selfEl.setAttribute("data-path", node.path);
    selfEl.setAttribute("aria-label", node.path);

    if (node.type === "folder") {
      selfEl.classList.add("mod-collapsible");

      const collapseIconEl = document.createElement("div");
      collapseIconEl.className =
        "tree-item-icon collapse-icon nav-folder-collapse-indicator";
      collapseIconEl.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="svg-icon right-triangle"><path d="M3 8L12 17L21 8"></path></svg>';
      selfEl.append(collapseIconEl);
    }

    const innerEl = document.createElement("div");
    innerEl.className = `tree-item-inner nav-${node.type}-title-content`;
    innerEl.setText(node.name);

    selfEl.append(innerEl);
    itemEl.append(selfEl);
    parentEl.append(itemEl);

    selfEl.addEventListener("click", async () => {
      if (node.type === "file") {
        await this.openFile(node.file);
      } else {
        await this.focusNativeFolder(state, node.path);
      }
    });

    if (node.children.length > 0) {
      const childrenEl = document.createElement("div");
      childrenEl.className = "tree-item-children nav-folder-children";
      itemEl.append(childrenEl);

      for (const child of node.children) {
        this.renderNode(state, child, childrenEl);
      }
    }
  }

  private async openFile(file: TAbstractFile) {
    if (!(file instanceof TFile)) {
      return;
    }

    await this.app.workspace.getLeaf("tab").openFile(file);
  }

  private async focusNativeFolder(state: ExplorerState, path: string) {
    this.resetFilter(state);

    await sleep(80);

    const folder = this.app.vault.getAbstractFileByPath(path);

    if (folder instanceof TFolder) {
      await this.revealFolderViaNativeView(folder);
    }

    await sleep(120);
    await this.expandFolderAncestors(path);
    this.flashNativeFolder(state.navEl, path);
  }

  private async revealFolderViaNativeView(folder: TFolder) {
    for (const leaf of this.app.workspace.getLeavesOfType(
      FILE_EXPLORER_VIEW_TYPE
    )) {
      const view = leaf.view as FileExplorerView;

      for (const methodName of [
        "revealInFolder",
        "revealFile",
        "setSelection"
      ] as const) {
        const method = view[methodName];

        if (typeof method !== "function") {
          continue;
        }

        try {
          await method.call(view, folder);
          return;
        } catch (error) {
          console.debug(
            "File Tree Filter native reveal failed",
            methodName,
            error
          );
        }
      }
    }
  }

  private async expandFolderAncestors(path: string) {
    const parts = path.split("/").filter(Boolean);

    for (let index = 1; index <= parts.length; index++) {
      const ancestorPath = parts.slice(0, index).join("/");
      const item = this.getNativeFileItem(ancestorPath);

      if (item) {
        await setNativeItemCollapsed(item, false);
        await sleep(80);
        continue;
      }

      const folderEl = this.findNativeFolderElInAnyExplorer(ancestorPath);

      if (folderEl && isCollapsedFolder(folderEl)) {
        clickFolderToggle(folderEl);
        await sleep(80);
      }
    }
  }

  private getNativeFileItem(path: string) {
    for (const leaf of this.app.workspace.getLeavesOfType(
      FILE_EXPLORER_VIEW_TYPE
    )) {
      const view = leaf.view as FileExplorerView;
      const item = view.fileItems?.[path];

      if (item) {
        return item;
      }
    }

    return null;
  }

  private findNativeFolderElInAnyExplorer(path: string) {
    for (const navEl of this.findFileExplorerNavs()) {
      const folderEl = findNativeFolderEl(navEl, path);

      if (folderEl) {
        return folderEl;
      }
    }

    return null;
  }

  private flashNativeFolder(navEl: HTMLElement, path: string) {
    const folderEl =
      findNativeFolderEl(navEl, path) ??
      this.findNativeFolderElInAnyExplorer(path);
    const titleEl =
      (folderEl?.querySelector(
        ":scope > .nav-folder-title, :scope > .tree-item-self"
      ) as HTMLElement | null) ?? folderEl;

    if (!titleEl) {
      return;
    }

    titleEl.scrollIntoView({ block: "center" });
    titleEl.classList.add(TARGET_FLASH_CLASS);

    window.setTimeout(() => {
      titleEl.classList.remove(TARGET_FLASH_CLASS);
    }, 1400);
  }

  private disposeState(state: ExplorerState) {
    if (state.disposed) {
      return;
    }

    state.disposed = true;

    if (state.inputTimer !== null) {
      window.clearTimeout(state.inputTimer);
    }

    state.resultsEl.remove();
    state.wrapperEl.remove();
    state.contentEl.classList.remove(NAV_CLASS, FILTERING_CLASS);
  }

  private normalizeText(text: string) {
    return String(text || "").trim().toLocaleLowerCase();
  }

  private normalizeSearchKey(text: string) {
    return this.normalizeText(text).replace(/\s+/g, "");
  }

  private parseQuery(query: string): ParsedQuery {
    if (query.startsWith("#")) {
      return {
        mode: "tag",
        text: this.normalizeSearchKey(query.slice(1))
      };
    }

    return {
      mode: "name",
      text: query
    };
  }

  private matchesFile(file: TAbstractFile, query: ParsedQuery) {
    if (query.mode === "tag") {
      return file instanceof TFile && this.matchesTags(file, query.text);
    }

    return this.matchesName(file.name, query.text);
  }

  private matchesName(name: string, normalizedQuery: string) {
    if (!normalizedQuery) {
      return true;
    }

    const compactQuery = normalizedQuery.replace(/\s+/g, "");

    return this.getSearchKeys(name).some(
      (key) => key.includes(normalizedQuery) || key.includes(compactQuery)
    );
  }

  private matchesTags(file: TFile, normalizedTagQuery: string) {
    const cache = this.app.metadataCache.getFileCache(file);

    if (!cache) {
      return false;
    }

    const tags = getAllTags(cache) ?? [];

    if (!normalizedTagQuery) {
      return tags.length > 0;
    }

    return tags.some((tag) => {
      const tagText = tag.replace(/^#/, "");

      return this.getSearchKeys(tagText).some((key) =>
        key.includes(normalizedTagQuery)
      );
    });
  }

  private getSearchKeys(name: string) {
    const normalizedName = this.normalizeText(name);
    const cached = this.searchKeyCache.get(normalizedName);

    if (cached) {
      return cached;
    }

    const keys = new Set<string>();
    keys.add(normalizedName);
    keys.add(this.normalizeSearchKey(name));

    const fullPinyin = this.toPinyinSearchKey(name, "pinyin");
    const firstLetters = this.toPinyinSearchKey(name, "first");

    if (fullPinyin) {
      keys.add(fullPinyin);
    }

    if (firstLetters) {
      keys.add(firstLetters);
    }

    const result = Array.from(keys).filter(Boolean);
    this.searchKeyCache.set(normalizedName, result);
    return result;
  }

  private toPinyinSearchKey(name: string, pattern: "pinyin" | "first") {
    return this.normalizeSearchKey(
      pinyin(name, {
        pattern,
        toneType: "none",
        type: "string",
        separator: "",
        nonZh: "consecutive"
      })
    );
  }
}

function createNode({
  path,
  name,
  type,
  file,
  matched
}: {
  path: string;
  name: string;
  type: NodeType;
  file: TAbstractFile;
  matched: boolean;
}): FilterNode {
  return {
    path,
    name,
    type,
    file,
    matched,
    children: [],
    parent: null
  };
}

function getAncestry(file: TAbstractFile) {
  const chain: TAbstractFile[] = [];
  let current: TAbstractFile | null = file;

  while (current) {
    if (current.path) {
      chain.unshift(current);
    }

    current = current.parent;
  }

  return chain;
}

function sortNode(node: FilterNode) {
  node.children.sort((a, b) => {
    if (a.type !== b.type) {
      return a.type === "folder" ? -1 : 1;
    }

    return a.name.localeCompare(b.name);
  });

  for (const child of node.children) {
    sortNode(child);
  }
}

function findNativeFolderEl(navEl: HTMLElement, path: string) {
  for (const folderEl of Array.from(
    navEl.querySelectorAll<HTMLElement>(".nav-folder")
  )) {
    if (getTreeItemPath(folderEl) === path) {
      return folderEl;
    }
  }

  return null;
}

function getTreeItemPath(itemEl: HTMLElement) {
  const pathEl = itemEl.matches("[data-path], [data-file-path]")
    ? itemEl
    : itemEl.querySelector<HTMLElement>(
        ":scope > .nav-folder-title[data-path], :scope > .nav-file-title[data-path], :scope > .tree-item-self[data-path], :scope > .nav-folder-title[data-file-path], :scope > .nav-file-title[data-file-path], :scope > .tree-item-self[data-file-path]"
      );

  if (!pathEl) {
    return "";
  }

  return (
    pathEl.getAttribute("data-path") ??
    pathEl.getAttribute("data-file-path") ??
    ""
  );
}

function isCollapsedFolder(folderEl: HTMLElement) {
  if (folderEl.classList.contains("is-collapsed")) {
    return true;
  }

  const selfEl = folderEl.querySelector<HTMLElement>(
    ":scope > .tree-item-self, :scope > .nav-folder-title"
  );

  if (selfEl?.getAttribute("aria-expanded") === "false") {
    return true;
  }

  const childrenEl = folderEl.querySelector<HTMLElement>(
    ":scope > .tree-item-children"
  );
  return Boolean(childrenEl && childrenEl.style.display === "none");
}

function clickFolderToggle(folderEl: HTMLElement) {
  const selfEl = folderEl.querySelector<HTMLElement>(
    ":scope > .tree-item-self, :scope > .nav-folder-title"
  );

  if (!selfEl) {
    return;
  }

  const toggleEl =
    selfEl.querySelector<HTMLElement>(".tree-item-icon.collapse-icon") ||
    selfEl.querySelector<HTMLElement>(".collapse-icon") ||
    selfEl.querySelector<HTMLElement>(".tree-item-icon") ||
    selfEl;

  toggleEl.dispatchEvent(
    new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      view: window
    })
  );
}

async function setNativeItemCollapsed(item: NativeFileItem, collapsed: boolean) {
  for (const methodName of ["setCollapsed", "setCollapse"] as const) {
    const method = item[methodName];

    if (typeof method === "function") {
      await method.call(item, collapsed);
      return true;
    }
  }

  if (typeof item.setState === "function") {
    await item.setState({ collapsed });
    return true;
  }

  const folderEl =
    item.el instanceof HTMLElement
      ? item.el
      : item.containerEl instanceof HTMLElement
        ? item.containerEl
        : item.selfEl instanceof HTMLElement
          ? item.selfEl.closest<HTMLElement>(".nav-folder")
          : null;

  if (!folderEl) {
    return false;
  }

  if (collapsed !== isCollapsedFolder(folderEl)) {
    clickFolderToggle(folderEl);
  }

  return true;
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}
