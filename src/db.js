import { MongoClient } from "mongodb";
import { MONGO_DB, MONGO_URL } from "./config.js";

export const mongo = new MongoClient(MONGO_URL);
export const products = mongo.db(MONGO_DB).collection("products");

export async function connectMongo() {
  await mongo.connect();
  // Empêche d'enregistrer deux fois le même produit
  await products.createIndex({ id: 1 }, { unique: true });
}
