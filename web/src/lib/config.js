// Runtime settings come from config.js, loaded by index.html before the app.
export const CONFIG = { apiUrl: '', studentName: 'Hendrix', ...(globalThis.CLOSET_CONFIG || {}) };
