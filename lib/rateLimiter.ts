const map = new Map<string, number[]>();
const WINDOW_MS = 60 * 1000; // 1 minute
const LIMIT = 6; // max actions per window

export const rateLimiter = {
  allow(userId: string) {
    const now = Date.now();
    const arr = map.get(userId) ?? [];
    const filtered = arr.filter(t => now - t < WINDOW_MS);
    if (filtered.length >= LIMIT) {
      map.set(userId, filtered);
      return false;
    }
    filtered.push(now);
    map.set(userId, filtered);
    return true;
  }
};
