# Medical App

A full-stack medical education and commerce platform for course enrollment, product sales, admin operations, newsletters, payments, and student account management.

This repository contains a production-style Next.js frontend and a NestJS backend. It was built to demonstrate real application engineering: role-based dashboards, typed API integration, Postgres persistence, Stripe checkout flows, S3 uploads, PDF generation, newsletter operations, and a structured admin experience.

## Project Highlights

- Public website for medical courses, workshops, products, blogs, contact, and service discovery
- Authentication flow with registration, login, OTP verification, password reset, and social login UI hooks
- Student dashboard for courses, orders, tickets, invoices, profile settings, and payment methods
- Admin dashboard for products, courses, workshops, users, orders, reviews, blogs, analytics, notifications, and newsletters
- Product commerce flow with cart, wishlist, checkout session creation, order history, invoice download, and review management
- Workshop enrollment flow with reservations, payment verification, ticket/QR support, refunds, calendar integration, and receipts
- Newsletter management for subscribers, broadcasts, cadence settings, course announcements, transmission history, and unsubscribe handling
- Backend APIs with JWT authentication, role guards, DTO validation, TypeORM entities, scheduled jobs, Stripe webhooks, AWS S3 signed uploads, and email provider support

## Tech Stack

### Frontend

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Axios
- Zod and React Hook Form
- Zustand
- Recharts
- pdf-lib
- Motion, GSAP, Lucide React, React Icons

### Backend

- NestJS 11
- TypeScript
- PostgreSQL
- TypeORM
- Passport JWT and role guards
- class-validator / class-transformer
- Stripe
- AWS S3 presigned uploads
- AWS SES / Zoho / SMTP email support
- PDFKit, pdf-lib, QR code generation, ICS calendar files
- Jest and Supertest

## Repository Structure

```text
Medical App/
├── Backend/
│   └── medical_backend/       # NestJS API, database entities, services, docs, Postman collections
├── Frontend/
│   └── medical-frontend/      # Next.js app, public site, user dashboard, admin dashboard
├── README.md                  # Full-stack overview
└── .gitignore                 # Root ignore rules for clean GitHub publishing
```

## Frontend Modules

- Public pages: home, about, courses, course details, store, product details, blogs, services, cart, checkout, contact, policies
- Auth pages: sign in, sign up, OTP verification, reset password, account created
- User dashboard: dashboard summary, enrolled courses, course details, order history, order details, invoices, tickets, settings
- Admin dashboard: analytics, products, courses, users, orders, reviews, blogs, notifications, newsletters, settings
- Shared services: client/server Axios clients, upload helpers, token utilities, typed API service modules, schema validation

## Backend Modules

- Auth and users
- Products, product categories, product tags, reviews, cart, wishlist
- Orders, payments, Stripe checkout, invoices, refunds, shipping labels
- Workshops, reservations, enrollments, tickets, certificates, refunds, calendar files
- Blogs, blog categories, tags, distribution workflows
- Newsletters, subscribers, broadcasts, cadence, transmissions, unsubscribe requests, course announcements
- Analytics, dashboard, notifications, contact messages
- Faculty, facilities, S3 uploads

## Local Development

### Prerequisites

- Node.js 20+
- npm
- PostgreSQL
- Stripe test account for payment flows
- Optional AWS S3/SES or Zoho credentials for upload and email flows

### Backend Setup

```bash
cd Backend/medical_backend
npm install
cp .env.example .env
npm run start:dev
```

The backend reads `.env` through `@nestjs/config`. Because the frontend also uses port `3000` by default, set the API to another port during local full-stack development, for example:

```env
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### Frontend Setup

```bash
cd Frontend/medical-frontend
npm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_SERVICE_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_FACEBOOK_APP_ID=
```

Run the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Useful Commands

### Backend

```bash
npm run start:dev
npm run build
npm run lint
npm run test
npm run test:e2e
```

### Frontend

```bash
npm run dev
npm run build
npm run lint
```

## Environment Variables

Backend configuration is documented in `Backend/medical_backend/.env.example` and includes:

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `PORT`, `NODE_ENV`, `FRONTEND_URL`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- OTP and email settings
- AWS S3 upload settings
- Stripe secret, webhook, publishable, success, and cancel URL settings
- Newsletter webhook and delivery settings
- Invoice supplier information
- Zoho mail integration settings

Frontend configuration:

- `NEXT_PUBLIC_SERVICE_URL`: backend API base URL
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: optional Google login client ID
- `NEXT_PUBLIC_FACEBOOK_APP_ID`: optional Facebook login app ID

Never commit real `.env` files. Use `.env.example` for safe documentation.

## API Surface

The API includes public, authenticated user, and admin routes. Important route groups include:

- `auth/*`
- `public/products/*`
- `public/blogs/*`
- `public/orders/*`
- `workshops/*`
- `cart/*`
- `wishlist/*`
- `payments/*`
- `users/*`
- `admin/products/*`
- `admin/workshops/*`
- `admin/orders/*`
- `admin/users/*`
- `admin/analytics/*`
- `admin/newsletters/*`
- `upload/*`

Backend reference docs and Postman collections are included in `Backend/medical_backend`, including `QUICK_START.md`, `POSTMAN_GUIDE.md`, `ENDPOINTS_SUMMARY.md`, and `Medical-Backend-API.postman_collection.json`.

## What This Project Demonstrates

- End-to-end feature ownership across frontend, backend, database, and external services
- Real-world admin workflows with filtering, tables, detail screens, updates, and operational actions
- Authenticated user experiences with redirects, token handling, and protected API calls
- Payment and checkout architecture with Stripe sessions, webhooks, invoices, and order summaries
- Typed service layers and DTO-driven validation instead of loosely coupled request handling
- Portfolio-ready product scope beyond CRUD: analytics, newsletters, uploads, refunds, tickets, and receipts

## Project Status

This is an actively developed full-stack project. The local repository contains generated docs, Postman collections, and implementation notes for API testing and handoff. Production secrets and local dependency folders are intentionally excluded from version control.
