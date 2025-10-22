export interface InjectedClient {
  init(): void | Promise<void>;
  cleanup(): void | Promise<void>;
}

// Default exported class for the injected client script.
// Tauri loader will instantiate this and call init()/cleanup().
export default class Client implements InjectedClient {
  private initialized = false;

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    // Place your client-side initialization logic here.
    // For example: register event listeners, setup RPC bridges, etc.
    console.info("[script] ini12312tasd1");
  }

  cleanup(): void {
    if (!this.initialized) return;
    this.initialized = false;
    // Clean up any resources created in init().
    console.info("[script] clean123up");
  }
}
