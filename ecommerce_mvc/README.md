# E-Commerce API (MVC) - Minimal Implementation

This repo contains a minimal Node.js + Express + Mongoose implementation following the **MVC pattern** for the task you uploaded.

What's included
- JWT authentication (User / Admin)
- Product CRUD (admin)
- Cart endpoints (per-user)
- Checkout flow with Mongoose transactions and stock reservation
- Mock payment endpoint that finalizes order and dispatches an async "email job"
- Joi validation and centralized error handling
- Postman collection included

Run locally
1. Install dependencies:
   npm install

2. Start MongoDB (local or MongoDB Atlas) and set environment variables in `.env`:
   MONGODB_URI=mongodb://localhost:27017/ecom_mvc
   JWT_SECRET=change_this_secret
   PORT=3000

3. Start server:
   npm run start

Postman
- A collection file `postman_collection.json` is included in the project root with ready-to-use requests.

Notes
- The "email job" is simulated by an in-memory queue worker (setTimeout) so this repository does not require Redis.
- This is a minimal implementation: extend for production (rate limiting, logging, real jobs, tests).
