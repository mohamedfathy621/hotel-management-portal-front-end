import { stubSettings } from "../Logic/stubs/stubUtils";

// Node has no localStorage; token storage and the stub session need one.
class MemoryStorage {
  private data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  clear() {
    this.data.clear();
  }
}
(globalThis as { localStorage?: unknown }).localStorage = new MemoryStorage();

stubSettings.latencyMs = 0;
