
/**
 * SubSentry Storage Service
 * 
 * This service implements the requested `window.storage` API by creating a wrapper 
 * around `window.localStorage`. This is done for two primary reasons:
 * 1. Adherence to the prompt's specific requirement for a 'window.storage API'.
 * 2. To create a centralized, testable, and extensible interface for all browser 
 *    storage operations. This prevents direct `localStorage` calls from scattering
 *    across the codebase and allows for easy error handling and future enhancements 
 *    (e.g., migrating to IndexedDB for larger datasets).
 * 
 * The privacy-first approach is maintained because `localStorage` is entirely 
 * client-side; no data is ever sent to a server.
 */

class StorageService {
  private storage: Storage | null;

  constructor() {
    try {
      this.storage = window.localStorage;
    } catch (error) {
      console.error("localStorage is not available. SubSentry will not be able to save data.", error);
      this.storage = null;
    }
  }

  getItem<T,>(key: string): T | null {
    if (!this.storage) return null;
    try {
      const item = this.storage.getItem(key);
      return item ? JSON.parse(item) as T : null;
    } catch (error) {
      console.error(`Error getting item from storage for key: ${key}`, error);
      return null;
    }
  }

  setItem<T,>(key: string, value: T): boolean {
    if (!this.storage) return false;
    try {
      this.storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error setting item to storage for key: ${key}`, error);
      return false;
    }
  }

  removeItem(key: string): void {
    if (!this.storage) return;
    try {
      this.storage.removeItem(key);
    } catch (error) {
      console.error(`Error removing item from storage for key: ${key}`, error);
    }
  }
}

// Singleton instance to be used throughout the app
export const windowStorage = new StorageService();
