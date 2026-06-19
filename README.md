# 🥇 AURUM – Luxury Fine Dining Restaurant

**A production-ready full-stack restaurant management system** matching the uploaded luxury dark/gold design reference.

---

## 🏗 Architecture Overview

```
aurum/
├── frontend/          ← Next.js 15 + TypeScript + Tailwind CSS + Framer Motion
│   └── src/
│       ├── app/       ← App Router pages
│       ├── components/← Reusable UI components
│       └── lib/       ← API client, store, utils
├── backend/           ← Node.js + Express.js REST API
│   └── src/
│       ├── controllers/
│       ├── routes/
│       └── middleware/
└── database/
    └── schema.sql     ← Complete MySQL schema + seed data
```

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary Gold | `#C9A84C` |
| Background | `#0A0A0A` |
| Card | `#111111` |
| Border | `#222222` |
| Text | `#F5F0E8` (cream) |
| Font Heading | Cormorant Garamond |
| Font Body | Montserrat |

---

## 🚀 Quick Start

### 1. Database Setup
```bash
mysql -u root -p < backend/database/schema.sql
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DB credentials and JWT secret
npm run dev
# → Runs on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
# → Runs on http://localhost:3000
```

---

## 🔐 Auth

| Role | Credentials |
|------|-------------|
| Super Admin | admin@aurum.com / Admin@123456 |
| Customer | Register via /auth/register |

---

## 📄 Pages

| Route | Page |
|-------|------|
| `/` | Homepage (Hero, About strip, Chef's Specials, Stats, Reserve CTA, Reviews) |
| `/about` | About, Values, Team |
| `/menu` | Full menu with search, filter, category, sort, pagination |
| `/menu/[slug]` | Dish detail with reviews & related items |
| `/gallery` | Masonry gallery with lightbox |
| `/reservation` | Booking form with availability check |
| `/contact` | Contact form + info |
| `/auth/login` | Login |
| `/auth/register` | Register |
| `/dashboard` | User dashboard |
| `/dashboard/orders` | Order history |
| `/admin/dashboard` | Admin analytics overview |
| `/admin/menu` | Menu CRUD |
| `/admin/categories` | Category management |
| `/admin/reservations` | Reservation management |
| `/admin/orders` | Order management |
| `/admin/customers` | Customer list |
| `/admin/reviews` | Review moderation |

---

## 🔌 API Endpoints

### Auth
```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me          (protected)
PUT  /api/auth/update-profile
PUT  /api/auth/change-password
POST /api/auth/forgot-password
POST /api/auth/reset-password
```

### Menu
```
GET    /api/menu                  → list with filters/search/sort/pagination
GET    /api/menu/featured
GET    /api/menu/chef-specials
GET    /api/menu/:slug
POST   /api/menu                  (admin)
PUT    /api/menu/:id              (admin)
DELETE /api/menu/:id              (admin)
```

### Categories
```
GET    /api/categories
POST   /api/categories            (admin)
PUT    /api/categories/:id        (admin)
DELETE /api/categories/:id        (admin)
```

### Reservations
```
POST   /api/reservations
GET    /api/reservations/mine     (auth)
GET    /api/reservations          (admin)
GET    /api/reservations/:id
PATCH  /api/reservations/:id/cancel
PATCH  /api/reservations/:id/status  (admin)
```

### Orders
```
POST   /api/orders
GET    /api/orders/mine           (auth)
GET    /api/orders                (admin)
GET    /api/orders/:id
PATCH  /api/orders/:id/status     (admin)
```

### Reviews
```
GET    /api/reviews
POST   /api/reviews
GET    /api/reviews/admin         (admin)
PATCH  /api/reviews/:id/approve   (admin)
PATCH  /api/reviews/:id/reply     (admin)
DELETE /api/reviews/:id           (admin)
```

### Analytics (Admin)
```
GET /api/analytics/dashboard
GET /api/analytics/revenue?period=monthly&year=2024
```

---

## 🗄 Database Tables

| Table | Description |
|-------|-------------|
| `users` | All users (customers & admins) with RBAC |
| `categories` | Menu categories with display order |
| `menu_items` | Full menu with dietary flags, badges, ratings |
| `reservations` | Table bookings with status workflow |
| `orders` | Customer orders (dine-in/takeaway/delivery) |
| `order_items` | Line items per order |
| `reviews` | Guest reviews with approval flow |
| `payments` | Payment records with gateway info |
| `contacts` | Contact form submissions |
| `gallery` | Gallery images by category |
| `coupons` | Discount codes |
| `restaurant_tables` | Physical table inventory |
| `site_settings` | CMS-style key-value settings |

---

## 🌍 Deployment

### Frontend → Vercel
```bash
cd frontend
vercel --prod
# Set env: NEXT_PUBLIC_API_URL=https://your-api.render.com/api
```

### Backend → Render
1. Connect GitHub repo
2. Build: `npm install`
3. Start: `node src/index.js`
4. Set all `.env` variables in Render dashboard

### Database → PlanetScale / Railway / AWS RDS
- Import `schema.sql`
- Update `DB_*` env vars in backend

---

## ✨ Features Checklist

### Customer
- [x] Luxury homepage matching uploaded design
- [x] Full menu with search, filters, categories
- [x] Chef's Specials section
- [x] Table reservation with availability check
- [x] Online ordering with cart (Zustand)
- [x] User registration & login (JWT)
- [x] User dashboard with order history & reservations
- [x] Review submission
- [x] Gallery with lightbox
- [x] Contact form
- [x] Responsive on all devices

### Admin
- [x] Analytics dashboard (revenue, orders, stats)
- [x] Menu CRUD with image upload
- [x] Category management
- [x] Reservation management with status update
- [x] Order management
- [x] Review moderation (approve/reply/delete)
- [x] Customer list
- [x] Site settings

### Tech
- [x] JWT Authentication + RBAC
- [x] Framer Motion animations throughout
- [x] Glassmorphism cards
- [x] Gold gradient accents
- [x] Cormorant Garamond + Montserrat typography
- [x] Cart persisted to localStorage
- [x] React Query for server state
- [x] Zustand for client state
- [x] Rate limiting & Helmet security
- [x] File upload with Multer
- [x] MySQL transactions for orders
- [x] Error handling middleware

---

## 📦 Tech Stack

**Frontend:** Next.js 15, React 18, TypeScript, Tailwind CSS, Framer Motion, Zustand, TanStack Query, React Hook Form, Axios

**Backend:** Node.js, Express.js, MySQL2, bcryptjs, jsonwebtoken, multer, express-validator, express-rate-limit, helmet, cors

**Database:** MySQL 8.0+

---

*Built to match the Aurum luxury fine dining design reference exactly.*
