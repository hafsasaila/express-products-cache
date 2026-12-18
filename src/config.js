const env = process.env;

export const PORT = Number(env.PORT ?? 3000);
export const MONGO_URL = env.MONGO_URL ?? "mongodb://localhost:27017";
export const MONGO_DB = env.MONGO_DB ?? "shop";
export const REDIS_URL = env.REDIS_URL ?? "redis://localhost:6379";
export const CACHE_TTL = Number(env.CACHE_TTL ?? 60); // en secondes
// limit=0 : dummyjson renvoie tous les produits
export const PRODUCTS_URL =
  env.PRODUCTS_URL ?? "https://dummyjson.com/products?limit=0";
