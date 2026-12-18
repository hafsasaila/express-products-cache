# API Produits : Express, MongoDB et Redis

API Express qui importe les produits de [dummyjson.com](https://dummyjson.com/products) dans MongoDB et les sert avec un cache Redis.

## Prérequis

- Node.js 20.19 ou plus
- MongoDB et Redis, installés localement ou lancés avec Docker

## Installation

```bash
npm install
docker compose up -d   # démarre MongoDB et Redis (inutile s'ils tournent déjà)
npm start
```

L'API est disponible sur http://localhost:3000.

## Endpoints

### `GET /seed/products`

Ajoute à MongoDB tous les produits de dummyjson qui n'existent pas encore. L'appel peut être répété sans créer de doublons.

```json
{ "total": 194, "inserted": 194, "alreadyExisting": 0 }
```

### `GET /products`

| Paramètre | Défaut | Description |
| --- | --- | --- |
| `limit` | 30 | Nombre de produits à renvoyer (`0` = tous) |
| `skip` | 0 | Nombre de produits à ignorer |

Exemple : `GET /products?limit=10&skip=20`

```json
{
  "cache": "MISS",
  "duration": "8.41 ms",
  "total": 194,
  "skip": 20,
  "limit": 10,
  "products": []
}
```

(La liste `products` est vidée ici pour raccourcir l'exemple.)

- `cache` : `MISS` si la réponse vient de MongoDB, `HIT` si elle vient de Redis
- `duration` : durée de traitement de la requête

Un paramètre invalide renvoie une erreur `400`.

## Fonctionnement du cache

- Un middleware s'applique à toutes les URL commençant par `/products`.
- La clé Redis est l'URL complète : `/products?limit=10` et `/products?limit=20` ont donc chacune leur entrée.
- Une entrée expire après 60 secondes.
- Le cache est vidé quand `/seed/products` ajoute des produits.
- Si Redis est arrêté, l'API continue de répondre depuis MongoDB.

Pour le vérifier, lancer deux fois la même requête : la première renvoie `MISS`, la seconde `HIT`.

```bash
curl http://localhost:3000/seed/products
curl "http://localhost:3000/products?limit=5"
curl "http://localhost:3000/products?limit=5"
```

## Configuration

Variables d'environnement facultatives :

| Variable | Défaut |
| --- | --- |
| `PORT` | `3000` |
| `MONGO_URL` | `mongodb://localhost:27017` |
| `MONGO_DB` | `shop` |
| `REDIS_URL` | `redis://localhost:6379` |
| `CACHE_TTL` | `60` (secondes) |
| `PRODUCTS_URL` | `https://dummyjson.com/products?limit=0` |

## Structure

```
src/
├── index.js    démarrage du serveur
├── app.js      routes
├── cache.js    client Redis et middleware de cache
├── db.js       connexion MongoDB
└── config.js   configuration
```
