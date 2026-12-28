import { getString } from "../utils/locale";
import { dirExists, resolveBaseDir } from "../utils/path";
import { getPref, setPref } from "../utils/prefs";

export class ZotidianPrefs {
  static async registerPreferencePane(): Promise<void> {
    await Zotero.PreferencePanes.register({
      pluginID: addon.data.config.addonID,
      src: rootURI + "content/preferences.xhtml",
      image: `chrome://${addon.data.config.addonRef}/content/icons/logo-brand.svg`,
      stylesheets: [rootURI + "content/preferences.css"],
    });
  }

  static async onPrefsEvent(
    type: string,
    data: { window: Window },
  ): Promise<void> {
    if (type === "chooseVaultPath") {
      await this.chooseVaultPath(data.window);
    } else if (type === "chooseBasePath") {
      await this.chooseBasePath(data.window);
    }
  }

  private static async chooseVaultPath(win: Window): Promise<void> {
    const currentPath = ((getPref("vaultPath") as string) || "").trim();
    const initialDir =
      currentPath && (await dirExists(currentPath)) ? currentPath : "";

    const picked = await new ztoolkit.FilePicker(
      getString("filepicker-vault-title"),
      "folder",
      undefined,
      undefined,
      win,
      undefined,
      initialDir,
    ).open();

    if (!picked) {
      return;
    }

    setPref("vaultPath", picked);
    this.syncInputValue(win, "vaultPath", picked);
  }

  private static async chooseBasePath(win: Window): Promise<void> {
    const currentVaultPath = ((getPref("vaultPath") as string) || "").trim();
    const currentBasePath = ((getPref("basePath") as string) || "").trim();

    let initialDir = "";
    if (currentBasePath) {
      const resolved = currentVaultPath
        ? resolveBaseDir(currentVaultPath, currentBasePath)
        : currentBasePath;
      if (resolved && (await dirExists(resolved))) {
        initialDir = resolved;
      }
    }
    if (
      !initialDir &&
      currentVaultPath &&
      (await dirExists(currentVaultPath))
    ) {
      initialDir = currentVaultPath;
    }

    const picked = await new ztoolkit.FilePicker(
      getString("filepicker-base-title"),
      "folder",
      undefined,
      undefined,
      win,
      undefined,
      initialDir,
    ).open();

    if (!picked) {
      return;
    }

    setPref("basePath", picked);
    this.syncInputValue(win, "basePath", picked);
  }

  private static syncInputValue(
    win: Window,
    prefKey: "vaultPath" | "basePath",
    value: string,
  ): void {
    const input = win.document.getElementById(
      `zotero-prefpane-${addon.data.config.addonRef}-${prefKey}`,
    ) as HTMLInputElement | null;
    if (input) {
      input.value = value;
    }
  }
}
