import { createClient } from "redis";
import { CACHE_TTL, REDIS_URL } from "./config.js";

const PREFIX = "cache:";

export const redis = createClient({ url: REDIS_URL, disableOfflineQueue: true });
redis.on("error", (err) => console.error("Redis :", err.message));

const elapsed = (start) => `${(performance.now() - start).toFixed(2)} ms`;

// Cache basé sur l'URL complète (chemin + paramètres).
// Si Redis est indisponible, l'API continue de répondre depuis MongoDB.
export async function cacheMiddleware(req, res, next) {
  if (req.method !== "GET") return next();

  const start = performance.now();
  const key = PREFIX + req.originalUrl;

  try {
    const cached = await redis.get(key);
    if (cached) {
      return res.json({
        cache: "HIT",
        duration: elapsed(start),
        ...JSON.parse(cached),
      });
    }
  } catch (err) {
    console.error("Lecture du cache impossible :", err.message);
  }

  const sendJson = res.json.bind(res);
  res.json = (body) => {
    // Les erreurs ne sont pas mises en cache
    if (res.statusCode !== 200) return sendJson(body);

    redis
      .set(key, JSON.stringify(body), { EX: CACHE_TTL })
      .catch((err) => console.error("Écriture du cache impossible :", err.message));

    return sendJson({ cache: "MISS", duration: elapsed(start), ...body });
  };

  next();
}

// Vide le cache quand les produits changent en base
export async function clearCache() {
  try {
    for await (const keys of redis.scanIterator({ MATCH: `${PREFIX}/products*` })) {
      if (keys.length) await redis.del(keys);
    }
  } catch (err) {
    console.error("Vidage du cache impossible :", err.message);
  }
}
