# Evento — Online Event Management (Vite + React + Node.js + MongoDB)

A minimal, working starter aligned with your scope: user auth/roles, event CRUD (organizer), registration & ticketing, and dashboards. Start fast, then expand.  

## 1) Prerequisites
- Node.js 18+ and npm
- MongoDB (local or Atlas connection string)
- Two terminals (client & server)

## 2) First run
```bash
cd server
cp .env.example .env     # update MONGODB_URI and JWT_SECRET
npm install
npm run dev              # http://localhost:5000

# in another terminal
cd ../client
npm install
npm run dev              # http://localhost:5173
```
The Vite dev server proxies `/api` to the Node server.

## 3) Default APIs
- `POST /api/auth/register` — name, email, password
- `POST /api/auth/login` — email, password (returns JWT)
- `GET  /api/events` — list events
- `GET  /api/events/:id` — event details
- `POST /api/events` — create (role: organizer/admin) — supports `multipart/form-data` with `banner` file
- `PUT  /api/events/:id` — update (role: organizer/admin)
- `DELETE /api/events/:id` — delete (role: organizer/admin)
- `POST /api/registrations` — register for an event (requires auth)
- `GET  /api/registrations/me` — my registrations/tickets

## 4) Make an organizer
After registering, update your user in MongoDB to `{ role: "organizer" }` to unlock the "Create Event" page.

## 5) Next steps
- Add admin panel routes/endpoints
- Real payments (Stripe/Razorpay) & webhooks
- Tickets as downloadable PDFs/QRs
- Cloud image uploads (e.g., Cloudinary/S3)
- Pagination/filters for events
- Swagger docs & Postman collection
- E2E tests and CI pipeline
