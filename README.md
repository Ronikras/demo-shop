# Demo Shop

Demo Shop is a small demo web shop: log in, browse a catalogue, manage a cart, apply a discount code and place an order.

- Frontend: React, Vite, React Router (`client/`)
- Backend: Express API under `/api` (`server/`)
- Shared rules for money, validation and catalogue filtering (`shared/`)
- In-memory storage: data is seeded on start and lost on restart

In production a single Node process serves both the API and the built frontend.

## Requirements

- Node.js 20 or newer (the Docker image uses Node 24 LTS)
- Docker with Compose v2 (optional)

## Run locally

```bash
npm install
npm run build
npm start          # http://localhost:3000
```

Development mode, with Vite middleware and server reload, on the same port:

```bash
npm run dev
```

Other scripts:

| Script | Description |
|---|---|
| `npm run build` | Type-checks, then builds the frontend to `dist/client` and the server to `dist/server` |
| `npm start` | Runs the production build |
| `npm run dev` | Runs the development server |
| `npm run typecheck` | Type-checks client and server |

## Run with Docker

Build and run a single instance from the local folder:

```bash
docker build -t demo-shop .
docker run --rm -p 3000:3000 -e ENABLE_TEST_RESET=1 demo-shop
```

Or with Compose:

```bash
docker compose up --build local
```

### Two instances side by side

`docker-compose.yml` builds two services directly from git refs (branches, tags or commit SHAs) of this repository. Each runs in its own container with its own memory:

| Service | Ref variable | URL |
|---|---|---|
| `app-a` | `APP_REF_A` (default `main`) | http://localhost:3000 |
| `app-b` | `APP_REF_B` (default `main`) | http://localhost:3001 |

```bash
APP_REF_A=main APP_REF_B=<other-branch> docker compose up --build
```

Both services have the reset endpoint enabled. The session cookie name includes the port (`demo_shop_sid_<PORT>`), so a browser can be logged in to both instances at the same time.

## Seed data

| E-mail | Password |
|---|---|
| alice@demo.shop | password123 |
| bob@demo.shop | password123 |

- 12 products, 4 in each category (Kitchen, Office, Outdoor)
- Discount code `SAVE10`: 10 % off the subtotal, once per order (case-insensitive)
- Order numbers start at 1001 and increase by one per instance

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `ENABLE_TEST_RESET` | not set | Set to `1` to enable `POST /api/test/reset` |

## Reset endpoint

When `ENABLE_TEST_RESET=1`, `POST /api/test/reset` restores the seed state. It clears all sessions, carts, discount codes and orders, and sets the order counter back to 1001. It responds with `204 No Content`. When the variable is not set, the endpoint responds with `404`.

```bash
curl -X POST http://localhost:3000/api/test/reset
```

## API overview

| Method | Path | Description |
|---|---|---|
| POST | `/api/login` | `{ email, password }`, starts a session (httpOnly cookie) |
| POST | `/api/logout` | Ends the session and clears the user's cart |
| GET | `/api/session` | `{ user }` or `{ user: null }` |
| GET | `/api/products` | Optional query: `search`, `category`, `sort=price-asc\|price-desc` |
| GET | `/api/cart` | Cart with item count, subtotal, discount and total (in cents) |
| POST | `/api/cart/items` | `{ productId }`, adds one item |
| PATCH | `/api/cart/items/:productId` | `{ quantity }` from 0 to 10; 0 removes the item |
| DELETE | `/api/cart/items/:productId` | Removes the item |
| POST | `/api/cart/discount` | `{ code }` |
| POST | `/api/orders` | `{ name, email, street, city, postal }`, places the order |
| GET | `/api/orders/:number` | An order of the current user |

## Branches

`main` is the current release; other versions live in separate branches.

## Versions

Each version is a branch of this repository.

| Version | Branch |
|---|---|
| 1.1 | `bugs-a` |
| 1.2 | `bugs-b` |
| 1.3 | `bugs-mix` |
| 1.4 | `bugs-all` |
| 1.5 | `bugs-tuning` |
| 2.0 | `main` |
