import { getLocaleID, getString } from "../utils/locale";
import { getPref, setPref } from "../utils/prefs";
import { joinPath, dirExists, ensureDir, resolveBaseDir } from "../utils/path";
import {
  getItemObsidianNoteFileName,
  getItemObsidianBaseFileName,
  getItemObsidianNoteFileContent,
  getItemObsidianBaseFileContent,
} from "../utils/zmetadata";

const XHTML_NS = "http://www.w3.org/1999/xhtml";
const MENU_ICON_STYLE_ID = "zotidian-menu-icon-style";
const ZOTIDIAN_ICON_PATHS = [
  "M177 741.93L163.83 780.65Q66.91 753.47 64.98 656.83L64.98 598.34Q64.98 536.56 12 536.56L12 487.7Q64.98 487.7 64.98 425.65L64.98 367.45Q65.81 318.02 90.52 287.55Q115.51 257.07 163.83 243.35L177 281.78Q129.51 297.15 127.86 365.8L127.86 425.1Q127.86 486.87 80.36 511.86Q127.86 537.11 127.86 599.44L127.86 657.93Q129.51 726.56 177 741.93ZM322.54 741.93L309.37 780.65Q212.45 753.47 210.53 656.83L210.53 598.34Q210.53 536.56 157.54 536.56L157.54 487.7Q210.53 487.7 210.53 425.65L210.53 367.45Q211.35 318.02 236.06 287.55Q261.04 257.07 309.37 243.35L322.54 281.78Q275.05 297.15 273.4 365.8L273.4 425.1Q273.4 486.87 225.9 511.86Q273.4 537.11 273.4 599.44L273.4 657.93Q275.05 726.56 322.54 741.93Z",
  "M653.51 355.9L446.5 656.26L660.1 656.26L660.1 711.72L362.48 711.72L362.48 666.7L569.23 367.98L363.86 367.98L363.86 311.97L653.51 311.97L653.51 355.9Z",
  "M714.35 780.65L701.17 741.93Q749.5 726.28 750.6 656.28L750.6 599.17Q750.6 535.75 800.56 512.13Q750.6 488.52 750.6 424.28L750.6 367.45Q749.5 297.43 701.17 281.78L714.35 243.35Q764.32 257.35 788.75 288.92Q813.19 320.22 813.19 371.01L813.19 425.92Q813.19 487.7 866.46 487.7L866.46 536.56Q813.19 536.56 813.19 598.34L813.19 652.44Q813.19 703.78 788.48 735.34Q764.05 766.64 714.35 780.65ZM859.9 780.65L846.71 741.93Q895.04 726.28 896.14 656.28L896.14 599.17Q896.14 535.75 946.11 512.13Q896.14 488.52 896.14 424.28L896.14 367.45Q895.04 297.43 846.71 281.78L859.9 243.35Q909.87 257.35 934.3 288.92Q958.73 320.22 958.73 371.01L958.73 425.92Q958.73 487.7 1012 487.7L1012 536.56Q958.73 536.56 958.73 598.34L958.73 652.44Q958.73 703.78 934.02 735.34Q909.59 766.64 859.9 780.65Z",
];

function isElementLike(value: unknown): value is Element {
  return Boolean(
    value &&
    typeof value === "object" &&
    (value as { nodeType?: number }).nodeType === 1,
  );
}

function resolveMenuIconColor(menuElem: Element): string {
  const style = menuElem.ownerDocument?.defaultView?.getComputedStyle(menuElem);
  const secondaryFill = style?.getPropertyValue("--fill-secondary")?.trim();
  if (secondaryFill) {
    return secondaryFill;
  }

  const textColor = style?.color || "";
  const rgbMatch = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(textColor);
  if (rgbMatch) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return lum > 128 ? "#989898" : "#6e6e6e";
  }

  return "#989898";
}

function ensureMenuIconScaleStyle(doc: Document | null): void {
  if (!doc || doc.getElementById(MENU_ICON_STYLE_ID)) {
    return;
  }
  const styleEl = doc.createElementNS(XHTML_NS, "style");
  styleEl.id = MENU_ICON_STYLE_ID;
  const noteL10nID = getLocaleID("menuitem-sync-note");
  const notesL10nID = getLocaleID("menuitem-sync-notes");
  styleEl.textContent = `
menuitem[data-l10n-id="${noteL10nID}"] > .menu-icon,
menuitem[data-l10n-id="${notesL10nID}"] > .menu-icon {
  transform: scale(1.22);
  transform-origin: center;
}
`;
  (doc.head || doc.documentElement)?.appendChild(styleEl);
}

function buildIconDataUri(color: string): string {
  const paths = ZOTIDIAN_ICON_PATHS.map((d) => `<path d="${d}"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="16" height="16" fill="${color}">${paths}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function applyMenuItemIconAndLabel(
  menuElem: Element,
  validCount: number,
): void {
  const targetL10nID = getLocaleID(
    validCount > 1 ? "menuitem-sync-notes" : "menuitem-sync-note",
  );
  if (menuElem.getAttribute("data-l10n-id") !== targetL10nID) {
    menuElem.setAttribute("data-l10n-id", targetL10nID);
  }

  const doc = menuElem.ownerDocument;
  ensureMenuIconScaleStyle(doc);

  const iconColor = resolveMenuIconColor(menuElem);
  const iconDataUri = buildIconDataUri(iconColor);

  menuElem.classList.add("menuitem-iconic");
  menuElem.setAttribute("image", iconDataUri);

  const styledElem = menuElem as HTMLElement;
  styledElem.style.setProperty("--menuitem-icon", `url("${iconDataUri}")`);
  styledElem.style.setProperty("list-style-image", `url("${iconDataUri}")`);

  const existingIcon = menuElem.querySelector(".menu-icon");
  if (existingIcon) {
    if (existingIcon.localName === "img") {
      (existingIcon as HTMLImageElement).src = iconDataUri;
    }
    (existingIcon as HTMLElement).style.setProperty("transform", "scale(1.22)");
    (existingIcon as HTMLElement).style.setProperty(
      "transform-origin",
      "center",
    );
    return;
  }

  const siblingUsesLightDomIcon = Boolean(
    menuElem.parentElement?.querySelector(
      "menuitem.menuitem-iconic .menu-icon",
    ),
  );
  if (siblingUsesLightDomIcon && doc) {
    const img = doc.createElementNS(XHTML_NS, "img") as HTMLImageElement;
    img.className = "menu-icon";
    img.setAttribute("alt", "");
    img.src = iconDataUri;
    img.style.setProperty("transform", "scale(1.22)");
    img.style.setProperty("transform-origin", "center");
    menuElem.insertBefore(img, menuElem.firstChild);
  }
}

function collectFromRoot(
  root: unknown,
  selector: string,
  noteL10nID: string,
  notesL10nID: string,
  elements: Set<Element>,
): void {
  if (!root || typeof root !== "object") {
    return;
  }
  if (isElementLike(root) && root.localName === "menuitem") {
    const l10n = root.getAttribute("data-l10n-id");
    if (l10n === noteL10nID || l10n === notesL10nID) {
      elements.add(root);
    }
  }
  const queryable = root as {
    querySelectorAll?: (s: string) => Iterable<Element>;
  };
  if (typeof queryable.querySelectorAll === "function") {
    for (const el of queryable.querySelectorAll(selector)) {
      elements.add(el);
    }
  }
}

function findMenuElements(event: Event | undefined, context: any): Element[] {
  const noteL10nID = getLocaleID("menuitem-sync-note");
  const notesL10nID = getLocaleID("menuitem-sync-notes");
  const selector = `menuitem[data-l10n-id="${noteL10nID}"], menuitem[data-l10n-id="${notesL10nID}"]`;
  const elements = new Set<Element>();

  if (isElementLike(context?.menuElem)) {
    elements.add(context.menuElem);
  }

  collectFromRoot(
    event?.currentTarget,
    selector,
    noteL10nID,
    notesL10nID,
    elements,
  );
  collectFromRoot(event?.target, selector, noteL10nID, notesL10nID, elements);
  const targetDoc = (event?.target as { ownerDocument?: Document } | null)
    ?.ownerDocument;
  collectFromRoot(targetDoc, selector, noteL10nID, notesL10nID, elements);

  const panes: Array<{ document?: Document }> =
    typeof (Zotero as any).getZoteroPanes === "function"
      ? (Zotero as any).getZoteroPanes()
      : [];
  for (const pane of panes) {
    collectFromRoot(
      pane?.document,
      selector,
      noteL10nID,
      notesL10nID,
      elements,
    );
  }
  collectFromRoot(
    Zotero.getActiveZoteroPane()?.document,
    selector,
    noteL10nID,
    notesL10nID,
    elements,
  );

  for (const win of Zotero.getMainWindows()) {
    collectFromRoot(win?.document, selector, noteL10nID, notesL10nID, elements);
  }

  return Array.from(elements);
}

export class Zotidian {
  static syncMenuItemsFromPopupEvent(event: Event): void {
    const sync = () => {
      const elements = findMenuElements(event, undefined);
      if (elements.length === 0) {
        return;
      }
      const selected = Zotero.getActiveZoteroPane()?.getSelectedItems() ?? [];
      const validCount = selected.filter(
        (item) => !item.isAttachment() && !item.isNote(),
      ).length;
      const hasValidItems = validCount > 0;
      for (const menuElem of elements) {
        (menuElem as XUL.MenuItem).disabled = !hasValidItems;
        applyMenuItemIconAndLabel(menuElem, validCount);
      }
    };
    sync();
    void Promise.resolve().then(sync);
  }

  static registerMenuManagerItem(): string | false {
    const menuManager = (Zotero as any).MenuManager;
    if (typeof menuManager?.registerMenu !== "function") {
      return false;
    }

    return menuManager.registerMenu({
      menuID: `${addon.data.config.addonRef}-export-obsidian`,
      pluginID: addon.data.config.addonID,
      target: "main/library/item",
      menus: [
        {
          menuType: "menuitem",
          l10nID: getLocaleID("menuitem-sync-note"),
          onShowing: (event: Event, context: any) => {
            const candidateItems: Zotero.Item[] =
              context?.items ??
              Zotero.getActiveZoteroPane()?.getSelectedItems() ??
              [];
            const validCount = candidateItems.filter(
              (item) => !item.isAttachment() && !item.isNote(),
            ).length;
            const hasValidItems = validCount > 0;
            if (typeof context?.setEnabled === "function") {
              context.setEnabled(hasValidItems);
            }

            const applyToElements = () => {
              for (const menuElem of findMenuElements(event, context)) {
                (menuElem as XUL.MenuItem).disabled = !hasValidItems;
                applyMenuItemIconAndLabel(menuElem, validCount);
              }
            };

            applyToElements();
            void Promise.resolve().then(applyToElements);
            Zotero.getMainWindow()?.setTimeout(applyToElements, 0);
          },
          onCommand: (_event: Event, context: any) => {
            const win =
              (context?.menuElem?.ownerGlobal as _ZoteroTypes.MainWindow) ||
              Zotero.getMainWindow();
            void this.exportSelectedItemsToObsidian(
              win,
              context?.items as Zotero.Item[] | undefined,
            );
          },
        },
      ],
    });
  }

  static unregisterMenuManagerItem(registrationID?: string | false): void {
    const panes: Array<{ document?: Document }> =
      typeof (Zotero as any).getZoteroPanes === "function"
        ? (Zotero as any).getZoteroPanes()
        : [];
    for (const pane of panes) {
      pane?.document?.getElementById(MENU_ICON_STYLE_ID)?.remove();
    }
    for (const win of Zotero.getMainWindows()) {
      win?.document?.getElementById(MENU_ICON_STYLE_ID)?.remove();
    }

    if (!registrationID) {
      return;
    }
    const menuManager = (Zotero as any).MenuManager;
    if (typeof menuManager?.unregisterMenu === "function") {
      menuManager.unregisterMenu(registrationID);
    }
  }

  static registerRightClickMenuItem(
    win: _ZoteroTypes.MainWindow,
    winToolkit: ZToolkit,
  ) {
    const menuIcon = `chrome://${addon.data.config.addonRef}/content/icons/logo.svg`;
    const menuPopup =
      (win.document.querySelector("#zotero-itemmenu") as XUL.MenuPopup) ||
      "item";

    winToolkit.Menu.register(menuPopup, {
      tag: "menuitem",
      id: "zotero-export-obsidian",
      label: getString("menuitem-sync-note", "label"),
      icon: menuIcon,
      isDisabled: () => {
        const selected = Zotero.getActiveZoteroPane()?.getSelectedItems() ?? [];
        return !selected.some((item) => !item.isAttachment() && !item.isNote());
      },
      onShowing: (elem) => {
        const selected = Zotero.getActiveZoteroPane()?.getSelectedItems() ?? [];
        const validCount = selected.filter(
          (item) => !item.isAttachment() && !item.isNote(),
        ).length;
        elem.setAttribute(
          "label",
          getString(
            validCount > 1 ? "menuitem-sync-notes" : "menuitem-sync-note",
            "label",
          ),
        );
      },
      commandListener: () => {
        void this.exportSelectedItemsToObsidian(win);
      },
    });
  }

  static async exportSelectedItemsToObsidian(
    win: _ZoteroTypes.MainWindow = Zotero.getMainWindow(),
    contextItems?: Zotero.Item[],
  ) {
    const rawItems =
      contextItems ?? Zotero.getActiveZoteroPane()?.getSelectedItems();
    if (!rawItems) {
      return;
    }

    const items = rawItems.filter(
      (item) => !item.isAttachment() && !item.isNote(),
    );
    if (!items.length) {
      new ztoolkit.ProgressWindow(addon.data.config.addonName)
        .createLine({
          text: getString("export-no-valid-items"),
          type: "default",
        })
        .show();
      return;
    }

    await Zotero.Schema.schemaUpdatePromise;

    const configuredVaultPath = ((getPref("vaultPath") as string) || "").trim();
    const alwaysAskFolder = Boolean(getPref("alwaysAskFolder"));
    const hasValidDefaultVault =
      configuredVaultPath !== "" && (await dirExists(configuredVaultPath));

    let vaultPathStr: string;
    if (hasValidDefaultVault && !alwaysAskFolder) {
      vaultPathStr = configuredVaultPath;
    } else {
      const pickedPath = await new ztoolkit.FilePicker(
        getString("filepicker-vault-title"),
        "folder",
        undefined,
        undefined,
        win,
        undefined,
        hasValidDefaultVault ? configuredVaultPath : "",
      ).open();

      // User cancelled folder picker
      if (!pickedPath) {
        return;
      }

      if (!(await dirExists(pickedPath))) {
        Zotero.alert(
          win,
          getString("alert-invalid-dir-title"),
          getString("alert-invalid-dir-body"),
        );
        return;
      }

      setPref("vaultPath", pickedPath);
      vaultPathStr = pickedPath;
    }

    const configuredBasePath = ((getPref("basePath") as string) || "").trim();
    const baseDirStr = resolveBaseDir(vaultPathStr, configuredBasePath);
    if (!baseDirStr || !(await ensureDir(baseDirStr))) {
      Zotero.alert(
        win,
        getString("alert-invalid-dir-title"),
        getString("alert-invalid-base-dir-body"),
      );
      return;
    }

    let succeeded = 0;
    let failed = 0;

    for (const item of items) {
      try {
        const itemObsidianNoteFileName = getItemObsidianNoteFileName(item);
        const itemObsidianNoteFileContent =
          getItemObsidianNoteFileContent(item);
        const itemObsidianNoteFilePath = joinPath(
          vaultPathStr,
          `${itemObsidianNoteFileName}.md`,
        );
        await IOUtils.writeUTF8(
          itemObsidianNoteFilePath,
          itemObsidianNoteFileContent,
        );

        const itemObsidianBaseFileName = getItemObsidianBaseFileName(item);
        const itemObsidianBaseFileContent =
          getItemObsidianBaseFileContent(item);
        const itemObsidianBaseFilePath = joinPath(
          baseDirStr,
          `${itemObsidianBaseFileName}.base`,
        );
        await IOUtils.writeUTF8(
          itemObsidianBaseFilePath,
          itemObsidianBaseFileContent,
        );

        succeeded++;
      } catch (err) {
        failed++;
        ztoolkit.log("[exportSelectedItemsToObsidian]", item.key, err);
      }
    }

    const progressWin = new ztoolkit.ProgressWindow(
      addon.data.config.addonName,
    );
    if (failed === 0) {
      progressWin
        .createLine({
          type: "success",
          text: getString("export-success", { args: { count: succeeded } }),
          progress: 100,
        })
        .show();
    } else {
      progressWin
        .createLine({
          type: "fail",
          text: getString("export-partial-fail", {
            args: { succeeded, failed },
          }),
          progress: 100,
        })
        .show();
    }
  }
}
