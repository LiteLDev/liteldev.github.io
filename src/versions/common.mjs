// Shared version comparison, validation, and JSON formatting helpers for src/versions/.

export const VERSION_RE = /^\d+(?:\.\d+){3}$/;
export const ANDROID_VERSION_RE = /^\d+(?:\.\d+){2,3}$/;
export const MD5_RE = /^[0-9a-f]{32}$/;

/**
 * Newest first, by the numeric segments (`1.16.1.02` and `1.16.1.2` compare equal).
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function compareDesc(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (y[i] ?? 0) - (x[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/**
 * Canonical JSON serialization for committed version databases.
 * @param {unknown} value
 * @returns {string}
 */
export function formatJson(value) {
  return JSON.stringify(value, null, 2) + '\n';
}
