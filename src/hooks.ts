import { ZotidianPrefs } from "./modules/preferences";
import { Zotidian } from "./modules/zotidian";
import { initLocale } from "./utils/locale";
import { createZToolkit } from "./utils/ztoolkit";

async function onStartup() {
  await Promise.all([
    Zotero.initializationPromise,
    Zotero.unlockPromise,
    Zotero.uiReadyPromise,
  ]);

  initLocale();
  await ZotidianPrefs.registerPreferencePane();
  addon.data.menuRegistrationID = Zotidian.registerMenuManagerItem();

  await Promise.all(
    Zotero.getMainWindows().map((win) => onMainWindowLoad(win)),
  );

  // Mark initialized as true to confirm plugin loading status
  // outside of the plugin (e.g. scaffold testing process)
  addon.data.initialized = true;
}

async function onMainWindowLoad(win: _ZoteroTypes.MainWindow): Promise<void> {
  const winToolkit = createZToolkit();
  addon.data.windowToolkits.set(win, winToolkit);

  win.MozXULElement.insertFTLIfNeeded(
    `${addon.data.config.addonRef}-addon.ftl`,
  );

  if (addon.data.menuRegistrationID) {
    const popupListener: EventListener = (event) => {
      Zotidian.syncMenuItemsFromPopupEvent(event);
    };
    win.addEventListener("popupshowing", popupListener, false);
    addon.data.popupListeners.set(win, popupListener);
  } else {
    Zotidian.registerRightClickMenuItem(win, winToolkit);
  }
}

async function onMainWindowUnload(win: Window): Promise<void> {
  const popupListener = addon.data.popupListeners.get(win);
  if (popupListener) {
    win.removeEventListener("popupshowing", popupListener, false);
    addon.data.popupListeners.delete(win);
  }
  addon.data.windowToolkits.get(win)?.unregisterAll();
  addon.data.windowToolkits.delete(win);
}

function onShutdown(): void {
  Zotidian.unregisterMenuManagerItem(addon.data.menuRegistrationID);
  addon.data.menuRegistrationID = false;
  for (const [win, popupListener] of addon.data.popupListeners.entries()) {
    win.removeEventListener("popupshowing", popupListener, false);
  }
  addon.data.popupListeners.clear();
  for (const winToolkit of addon.data.windowToolkits.values()) {
    winToolkit.unregisterAll();
  }
  addon.data.windowToolkits.clear();
  addon.data.ztoolkit.unregisterAll();
  // Remove addon object
  addon.data.alive = false;
  // @ts-expect-error - Plugin instance is not typed
  delete Zotero[addon.data.config.addonInstance];
}

function onPrefsEvent(type: string, data: { window: Window }): void {
  void ZotidianPrefs.onPrefsEvent(type, data);
}

export default {
  onStartup,
  onShutdown,
  onMainWindowLoad,
  onMainWindowUnload,
  onPrefsEvent,
};
