import express from "express";
import { cacheMiddleware, clearCache } from "./cache.js";
import { PRODUCTS_URL } from "./config.js";
import { products } from "./db.js";

export const app = express();

app.get("/seed/products", async (req, res) => {
  const response = await fetch(PRODUCTS_URL);
  if (!response.ok) {
    return res
      .status(502)
      .json({ error: `dummyjson a répondu avec le statut ${response.status}` });
  }
  const { products: items } = await response.json();

  // $setOnInsert + upsert : insère le produit seulement s'il n'existe pas
  const result = await products.bulkWrite(
    items.map((item) => ({
      updateOne: {
        filter: { id: item.id },
        update: { $setOnInsert: item },
        upsert: true,
      },
    })),
    { ordered: false },
  );

  if (result.upsertedCount > 0) await clearCache();

  res.json({
    total: items.length,
    inserted: result.upsertedCount,
    alreadyExisting: result.matchedCount,
  });
});

// Entier positif ou nul, valeur par défaut si absent, null si invalide
function parseParam(value, defaultValue) {
  if (value === undefined) return defaultValue;
  return /^\d{1,9}$/.test(value) ? Number(value) : null;
}

app.use("/products", cacheMiddleware);

app.get("/products", async (req, res) => {
  const limit = parseParam(req.query.limit, 30);
  const skip = parseParam(req.query.skip, 0);
  if (limit === null || skip === null) {
    return res
      .status(400)
      .json({ error: "limit et skip doivent être des entiers positifs ou nuls" });
  }

  const [items, total] = await Promise.all([
    products
      .find({}, { projection: { _id: 0 } })
      .sort({ id: 1 })
      .skip(skip)
      .limit(limit) // 0 = pas de limite
      .toArray(),
    products.countDocuments(),
  ]);

  res.json({ total, skip, limit, products: items });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Erreur interne du serveur" });
});
