import { config } from "../package.json";
import hooks from "./hooks";
import { createZToolkit } from "./utils/ztoolkit";

class Addon {
  public data: {
    alive: boolean;
    config: typeof config;
    env: "development" | "production";
    initialized?: boolean;
    ztoolkit: ZToolkit;
    windowToolkits: Map<Window, ZToolkit>;
    popupListeners: Map<Window, EventListener>;
    menuRegistrationID?: string | false;
    locale?: {
      current: any;
    };
  };
  // Lifecycle hooks
  public hooks: typeof hooks;
  // APIs
  public api: object;

  constructor() {
    this.data = {
      alive: true,
      config,
      env: __env__,
      initialized: false,
      ztoolkit: createZToolkit(),
      windowToolkits: new Map(),
      popupListeners: new Map(),
    };
    this.hooks = hooks;
    this.api = {};
  }
}

export default Addon;
