interface Bucket {
  timestamps: number[];
}

const DEFAULT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 10 * 60 * 1000);
const DEFAULT_IP_MAX = Number(process.env.RATE_LIMIT_IP_MAX || 12);
const DEFAULT_MAT_MAX = Number(process.env.RATE_LIMIT_MATRICULE_MAX || 6);

const g = globalThis as typeof globalThis & {
  __binomeRateIp?: Map<string, Bucket>;
  __binomeRateMat?: Map<string, Bucket>;
};

const ipStore = (g.__binomeRateIp ??= new Map<string, Bucket>());
const matStore = (g.__binomeRateMat ??= new Map<string, Bucket>());

function checkAndRecord(
  store: Map<string, Bucket>,
  key: string,
  maxHits: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = store.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= maxHits) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    store.set(key, bucket);
    return { allowed: false, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  store.set(key, bucket);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkRateLimit(
  ip: string,
  matricule: string
): { allowed: boolean; retryAfterSeconds: number } {
  const ipRes = checkAndRecord(
    ipStore,
    `ip:${ip}`,
    DEFAULT_IP_MAX,
    DEFAULT_WINDOW_MS
  );
  if (!ipRes.allowed) return ipRes;

  if (matricule) {
    const matRes = checkAndRecord(
      matStore,
      `mat:${matricule}`,
      DEFAULT_MAT_MAX,
      DEFAULT_WINDOW_MS
    );
    if (!matRes.allowed) return matRes;
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
