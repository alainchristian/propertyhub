/**
 * Thin wrapper that prefers window.storage (Claude artifact API)
 * and falls back to localStorage for regular browser environments.
 */
const storage = {
  get: async (key) => {
    try {
      if (window.storage) return await window.storage.get(key);
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : null;
    } catch {
      return null;
    }
  },

  set: async (key, value) => {
    try {
      if (window.storage) return await window.storage.set(key, value);
      if (value === null) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch {
      /* ignore write failures */
    }
  },
};

export default storage;
