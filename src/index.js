import { app } from "./app.js";
import { redis } from "./cache.js";
import { PORT } from "./config.js";
import { connectMongo } from "./db.js";

await connectMongo();
// Pas de await : si Redis est arrêté, l'API démarre quand même sans cache
redis.connect().catch((err) => console.error("Redis :", err.message));

app.listen(PORT, () => console.log(`API disponible sur http://localhost:${PORT}`));
