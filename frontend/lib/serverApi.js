// Used by Server Components (pages, metadata). Talks to the Express API directly; never throws.
const BACKEND = (process.env.BACKEND_URL || 'http://localhost:5000').replace(/\/$/, '');

/**
 * @returns {Promise<{ ok: boolean, status: number, data: any }>}
 *  - ok false + status 0  → API unreachable
 *  - ok false + status 404 → not found
 */
export async function serverGet(path) {
  try {
    const res = await fetch(`${BACKEND}/api${path}`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    let data = null;
    try {
      data = await res.json();
    } catch (_) {
      /* non-JSON */
    }
    return { ok: res.ok, status: res.status, data };
  } catch (_) {
    return { ok: false, status: 0, data: null };
  }
}
