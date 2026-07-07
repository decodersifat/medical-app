# Medical App Backend

NestJS API for the Medical App platform. It powers authentication, admin operations, product commerce, workshop enrollment, payments, newsletters, uploads, analytics, notifications, and user dashboards.

## Features

- JWT authentication with Passport and role-based admin guards
- PostgreSQL persistence through TypeORM entities
- Global validation with DTO whitelisting and request transformation
- Central exception handling with a global exception filter
- Product catalog, categories, tags, public product browsing, cart, wishlist, and reviews
- Order management, user order history, Stripe checkout sessions, refunds, shipping labels, and invoice downloads
- Workshop/course management with reservations, enrollments, attendees, tickets, QR codes, refunds, certificates, and calendar files
- Blog management, public blog listings, blog categories, tags, publishing calendar, and distribution workflows
- Newsletter platform with subscribers, broadcasts, cadence, transmissions, course announcements, delivery events, and unsubscribe handling
- Admin analytics, dashboard summaries, notifications, users, faculty, facilities, and contact messages
- AWS S3 signed upload URLs
- Email provider support through SMTP, AWS SES, and Zoho-related configuration

## Tech Stack

- NestJS 11
- TypeScript
- PostgreSQL
- TypeORM
- Passport JWT
- class-validator and class-transformer
- Stripe
- AWS SDK for S3 and SES
- Nodemailer
- PDFKit, pdf-lib, qrcode, bwip-js, ics
- Jest and Supertest

## Folder Structure

```text
medical_backend/
├── src/
│   ├── auth/                 # Auth controllers, JWT strategy, guards, DTOs
│   ├── users/                # User profiles, admin user management, settings
│   ├── products/             # Product catalog and public product APIs
│   ├── orders/               # Admin/user order workflows
│   ├── payments/             # Stripe sessions, webhooks, invoices
│   ├── workshops/            # Courses, reservations, enrollments, tickets, refunds
│   ├── newsletters/          # Subscribers, broadcasts, cadence, delivery, course announcements
│   ├── blog/                 # Blog CMS and public blog APIs
│   ├── analytics/            # Admin analytics APIs
│   ├── dashboard/            # Admin and public dashboard summaries
│   ├── upload-s3/            # Presigned upload URL APIs
│   ├── common/               # Filters, services, utilities, enums, interfaces
│   └── ...
├── test/                     # E2E tests
├── img/                      # Documentation images
├── .env.example              # Safe environment template
└── *.md / *.json             # API docs and Postman collections
```

## Environment Variables

Copy `.env.example` to `.env` and fill in values:

```bash
cp .env.example .env
```

Important groups:

- Database: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- App: `PORT`, `NODE_ENV`, `FRONTEND_URL`
- Auth: `JWT_SECRET`, `JWT_EXPIRES_IN`
- OTP and email: `OTP_EXPIRE_SEC`, `OTP_VERIFY_SESSION_SEC`, SMTP settings, SES settings, Zoho settings
- AWS S3: `AWS_S3_BUCKET`, `AWS_S3_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
- Stripe: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY`, checkout URLs
- Newsletter: `NEWSLETTER_WEBHOOK_SECRET`
- Invoice supplier fields: `INVOICE_SUPPLIER_*`

For local full-stack development, set:

```env
PORT=5000
FRONTEND_URL=http://localhost:3000
```

## Getting Started

```bash
npm install
npm run start:dev
```

The API listens on `PORT` or `3000` by default.

## Scripts

```bash
npm run start        # Start NestJS
npm run start:dev    # Start in watch mode
npm run build        # Compile production build
npm run start:prod   # Run compiled dist/main
npm run lint         # Run ESLint with fixes
npm run format       # Format source and tests
npm run test         # Run unit tests
npm run test:e2e     # Run E2E tests
npm run test:cov     # Run coverage
```

## API Route Groups

- `auth/*`: register, login, social login, OTP, password reset
- `public/products/*`: public product browsing, categories, filters, cart price calculation
- `public/blogs/*`: public blog listings, trending blogs, blog detail
- `public/orders/*`: student order summary, history, shipping address, checkout
- `workshops/*`: public workshops, student courses, reservations, payment verification, tickets
- `workshops/private/*`: authenticated student course details, refunds, tickets, certificates, calendar files
- `cart/*` and `wishlist/*`: authenticated shopping state
- `payments/*`: product order summaries, checkout sessions, Stripe webhook, invoices
- `users/*`: user profile, password, payment settings
- `admin/products/*`, `admin/workshops/*`, `admin/orders/*`, `admin/users/*`: operational admin APIs
- `admin/blog/*` and `admin/blog-categories/*`: blog CMS
- `admin/newsletters/*`: subscribers, broadcasts, cadence, transmissions, unsubscribe requests, course announcements
- `admin/analytics/*` and `admin/dashboard/*`: analytics and summary metrics
- `upload/*`: signed upload URLs and upload health

## Authentication and Authorization

- Public endpoints are available without a token.
- Authenticated user endpoints use `Authorization: Bearer <token>`.
- Admin endpoints use JWT plus role checks through `RolesGuard`.
- DTO validation strips unknown fields and rejects non-whitelisted input.

## Documentation and Postman

The backend includes extra API handoff material:

- `QUICK_START.md`
- `POSTMAN_GUIDE.md`
- `ENDPOINTS_SUMMARY.md`
- `INDEX.md`
- `Medical-Backend-API.postman_collection.json`
- Additional module-specific guides for products, blogs, workshops, checkout, and tests

## Recruiter Notes

This backend demonstrates modular NestJS architecture, real database modeling, protected admin operations, Stripe payment architecture, file uploads, scheduled/newsletter workflows, PDF/QR/calendar generation, and practical API documentation for frontend integration.
