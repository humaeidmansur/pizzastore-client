# PizzaHub Client (Assignment 9)

Next.js App Router frontend for PizzaHub.

## Features
- Public pages: Home, Menu, Menu Details, Cart, Login/Register, About, Contact
- Better Auth client integration (email/password + Google)
- Role-based dashboards: customer, vendor, admin
- Customer: browse/search/filter/sort menu, cart, place order, order history, cancel pending, profile
- Vendor: menu CRUD with Cloudinary upload, profile picture upload, order management (accept/reject/delivered), subscription page
- Customers: profile picture upload with preview and progress; uploaded `secure_url` is saved to the authenticated user profile
- Customers: order history search, status filters, details, pending cancellation, and safe hide/restore for cancelled/delivered orders
- Vendors: Premium cancellation at period end or immediately, with confirmation and Stripe webhook-driven status updates
- Admin: stats, users/roles, menu approvals, orders, transactions
- Responsive UI with Tailwind + shadcn/ui + Lucide + Framer Motion

## Setup
1. cd client
2. 
pm install
3. Copy .env.example to .env.local and fill values
4. Run dev server: 
pm run dev

App default: http://localhost:3000

## Scripts
- 
npm run dev
- 
npm run build
- 
npm run start
- 
npm run lint

## Environment Variables
See .env.example.
- MONGODB_URI / DB_NAME - Better Auth Mongo adapter
- BETTER_AUTH_SECRET / BETTER_AUTH_URL / NEXT_PUBLIC_APP_URL
- GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
- BACKEND_API_URL - Express API base URL used by proxy route
- Cloudinary credentials are configured only in the Express server environment; never add the API secret to the client.

## API Proxy
Browser calls go to /api/backend/* (Next.js route handler) and are forwarded to the Express server with cookies.

## Notes
- Do not commit .env* secrets.
- Server-side validation/authorization is the source of truth.
- Cloudinary images are allowed through `next/image` remote patterns; existing ImgBB, Unsplash, and Google image URLs remain allowed.
