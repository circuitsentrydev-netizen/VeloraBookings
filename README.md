# VeloraBookings

**Find Your Place. Feel at Home.**

A premium accommodation booking platform for South Africa, supporting nightly, weekly, and monthly stays with prices in ZAR (R).

## Planned stack

- Frontend: React, TypeScript, Vite
- API: Node.js, Express, TypeScript
- Database: Neon PostgreSQL
- Payments: Paystack checkout and admin-verified EFT
- Hosting: Vercel (frontend) and Render (API)

## Project structure

- `frontend/` — customer website and admin interface
- `backend/` — API, database schema, and payment workflows

## Security

Never commit `.env` files, payment secret keys, database credentials, or customer information. Payment verification must be performed server-side.
