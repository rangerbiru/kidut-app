export const LOCK_AFTER_MS = 60_000;

export const shouldLock = (backgroundedAt: number | null, now: number): boolean =>
  backgroundedAt !== null && now - backgroundedAt >= LOCK_AFTER_MS;
