# Medical App Frontend

Next.js frontend for a medical education and commerce platform. The app combines a public marketing/catalog experience, authenticated student workflows, and a full admin dashboard.

## Features

- Public pages for home, about, services, courses, course details, store, product details, blogs, cart, checkout, contact, privacy, and terms
- Auth screens for sign in, sign up, OTP verification, reset password, and account creation confirmation
- Student dashboard for enrolled courses, course details, tickets, order history, order details, invoices, and account settings
- Admin dashboard for analytics, products, courses, users, orders, reviews, blogs, notifications, newsletters, and settings
- Product cart, wishlist, checkout success/cancel pages, and order invoice generation
- Workshop enrollment, checkout success, downloadable receipt, calendar-oriented course details, and ticket screens
- Typed API service layer for public, user, and admin endpoints
- Axios client/server clients with JWT cookie support and automatic sign-in redirect on unauthorized client requests
- Form validation with Zod and React Hook Form
- Data visualizations with Recharts and polished interface components with Tailwind CSS

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Axios
- Zod
- React Hook Form
- Zustand
- Recharts
- pdf-lib
- Motion, GSAP, Lucide React, React Icons

## Folder Structure

```text
medical-frontend/
├── app/                 # App Router pages, layouts, route handlers, dashboards
├── components/          # Shared UI, layout, dialogs, cards, buttons
├── config/              # Environment wrapper
├── constant/            # Navigation and app constants
├── hooks/               # Shared React hooks
├── public/              # Static assets and images
├── schema/              # Zod schemas and form helpers
├── service/             # API service modules and Axios clients
├── store/               # Zustand stores
├── types/               # Shared TypeScript API/UI types
└── utils/               # Token, upload, course, image, and formatting utilities
```

## Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SERVICE_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_FACEBOOK_APP_ID=
```

`NEXT_PUBLIC_SERVICE_URL` is required because API clients use it as the base URL.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For local full-stack development, run the NestJS backend on a different port, such as `5000`, then set `NEXT_PUBLIC_SERVICE_URL=http://localhost:5000`.

## Scripts

```bash
npm run dev      # Start the Next.js development server
npm run build    # Create a production build
npm run start    # Start the production server
npm run lint     # Run ESLint
```

## Main Route Areas

- `/public/(pages)/home`
- `/public/(pages)/courses`
- `/public/(pages)/store`
- `/public/(pages)/blogs`
- `/public/auth/(pages)/sign-in`
- `/dashboard/user/(pages)/dashboard`
- `/dashboard/user/(pages)/course`
- `/dashboard/user/(pages)/order-history`
- `/dashboard/admin/(pages)/admin-dashboard`
- `/dashboard/admin/(pages)/products`
- `/dashboard/admin/(pages)/courses`
- `/dashboard/admin/(pages)/orders-and-sales`
- `/dashboard/admin/(pages)/newsletters`
- `/dashboard/admin/(pages)/analytics`

## Integration Notes

- API requests are centralized under `service/`.
- Browser requests use `service/base/axios_client.ts`.
- Server-side requests use `service/base/axios_server.ts` and read the JWT from cookies.
- Unauthorized browser responses clear the token and redirect users to the sign-in page with a return URL.
- Upload helpers request signed URLs from the backend and upload directly to object storage.
- PDF route handlers generate invoices/receipts with `pdf-lib`.

## Recruiter Notes

This frontend demonstrates large-scale App Router organization, role-specific dashboard UX, typed service integration, checkout workflows, file upload handling, client/server rendering boundaries, and practical product thinking across public, student, and admin experiences.
