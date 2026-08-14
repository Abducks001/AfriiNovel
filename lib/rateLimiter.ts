type Bucket = {
  timestamps: number[];
};

const buckets = new Map<string, Bucket>();

/**
 * Sliding-window rate limiter keyed by a composite scope string
 * (e.g. `review:create:user_123`). This allows fine-grained limits
 * per user + action while keeping the implementation simple and
 * dependency-free.
 */
export const rateLimiter = {
  /**
   * Check if an action is allowed for the given scope.
   * @param scope Unique key identifying the user/action (e.g. "review:create:user_123").
   * @param limit Max number of actions within the window.
   * @param windowMs Window size in milliseconds.
   */
  allow(scope: string, limit = 6, windowMs = 60_000): boolean {
    const now = Date.now();
    const bucket = buckets.get(scope) ?? { timestamps: [] as number[] };

    // Drop timestamps outside the window.
    bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

    if (bucket.timestamps.length >= limit) {
      buckets.set(scope, bucket);
      return false;
    }

    bucket.timestamps.push(now);
    buckets.set(scope, bucket);
    return true;
  },

  /** Alias used by older callers: one bucket per user id. */
  allowUser(userId: string, limit = 6, windowMs = 60_000): boolean {
    return this.allow(`user:${userId}`, limit, windowMs);
  },

  /** Drop a user's buckets (e.g. on rate-limit reset or moderation). */
  reset(scope: string): void {
    buckets.delete(scope);
  },
};