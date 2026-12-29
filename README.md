# Pure Kerala Journeys: Kerala Tours & Travel Website

React + Express + MongoDB website dedicated to Kerala tour packages across Alleppey, Munnar, Fort Kochi, Thekkady, Wayanad, Varkala & Kovalam, Kumarakom, and Bekal. All business details, packages, testimonials and team members are **sample data**.

## Run locally

1. `npm run install:all`
2. `cp server/.env.example server/.env` and set `MONGODB_URI` (MongoDB Atlas free M0 cluster works) and optionally `ADMIN_TOKEN` (24+ characters).
3. `npm run seed` loads 10 sample Kerala packages and 2 clearly fake enquiries (all flagged `isSample: true`).
4. In two terminals: `npm run dev:server` (port 5000) and `npm run dev:client` (port 5173, proxies `/api`).

> Note: If the backend/MongoDB is not running yet, the frontend falls back to reading `client/src/data/packages.json` so all Kerala packages and destinations remain browsable immediately. Enquiry and booking submissions require the backend server.

## Production

`npm run build`, set `NODE_ENV=production` and `SITE_URL`, then `npm start`. Express serves the built app and injects each page's title, description, canonical URL, Open Graph tags and JSON-LD into the HTML so crawlers see them without running JavaScript. `/sitemap.xml` and `/robots.txt` are generated from the database.

## Where things live

- `client/src/data/`: static Kerala content (`destinations.json`, `packages.json`, `siteConfig.js`, `content.js`). `destinations.json` and `packages.json` are shared with the server seed script.
- `client/public/images/destinations/`: local destination photography used across destinations and packages.
- `server/src/models/`: TourPackage, Customer, Enquiry, Booking.
- `server/src/seed/sampleData.js`: builds sample MongoDB records from `destinations.json` and `packages.json`. `npm run seed` only replaces records flagged `isSample`.

## Managing packages without touching React

Set `ADMIN_TOKEN`, then call the admin API with `Authorization: Bearer <token>`:

- `GET/POST /api/admin/packages`, `PUT/DELETE /api/admin/packages/:slug`
- `GET /api/admin/enquiries`, `PATCH /api/admin/enquiries/:id` `{ "status": "contacted" }`
- `GET /api/admin/bookings`, `PATCH /api/admin/bookings/:id` `{ "status": "confirmed" }`
