# ShopEase — Full-Stack E-Commerce Application

A modern, security-hardened full-stack e-commerce platform built with **FastAPI**, **SQLAlchemy**, and **React (Vite)**, featuring a **Warm Editorial Boutique** UI/UX design system and centralized `.env` configuration.

---

## UI/UX & Design System

- **Palette**: Deep Forest Emerald (`#0F3D3E`), Terracotta (`#C85A32`), Warm Ivory (`#FAF7F2`), Soft Sand (`#F2ECE1`), Charcoal Ink (`#1C1917`).
- **Typography**: `Instrument Serif` for editorial headlines paired with `Plus Jakarta Sans` for crisp UI and body copy.
- **Pages**:
  - **Home**: Editorial hero, value pillars, department showcase, featured signatures.
  - **Collection (`/shop`)**: Category filter pills, search bar, sort selector (`featured`, `price_asc`, `price_desc`, `rating`, `newest`).
  - **Product Detail (`/products/:id`)**: Stock status, quantity selector, customer reviews, and review submission.
  - **Shopping Bag (`/cart`) & Checkout (`/checkout`)**: Persistent server-side cart, complimentary shipping progress, tax/shipping breakdown, and atomic checkout.
  - **Orders (`/orders`) & Auth (`/auth`)**: Order history with status badges, JWT login/registration with password policy.
  - **Admin Dashboard (`/admin`)**: Storefront KPIs, inventory management, and order fulfillment status updates.

---

## Security Architecture

- **Centralized `.env` Config**: All secrets, JWT settings, DB URLs, CORS origins, rate limits, seed credentials, and pricing/tax rules are loaded from the root `.env` file (`.env` is gitignored; `.env.example` is committed).
- **Authentication & RBAC**:
  - Passwords hashed with `bcrypt` (`BCRYPT_ROUNDS` from `.env`) and validated for length + complexity.
  - Stateless JWT access & refresh tokens (`PyJWT`) with explicit `type` claim verification (`access` vs `refresh`).
  - Role-based access control (`customer` and `admin`) enforced via FastAPI dependencies.
- **HTTP & Network Hardening**:
  - `TrustedHostMiddleware` and strict `CORSMiddleware` allowlists from `.env`.
  - `SecurityHeadersMiddleware` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control`).
  - `RateLimitMiddleware` using a sliding window on `/auth/*` and API routes.
- **Server-Side Integrity**:
  - Subtotals, tax (`TAX_RATE`), and shipping (`FREE_SHIPPING_THRESHOLD`, `SHIPPING_FEE`) are calculated strictly on the server.
  - Checkout atomically validates and deducts product stock inside a database transaction.

---

## Project Structure

```text
ShopEase-Full-Stack-_E-Commerce-_App/
├── .env.example              # Environment template (copy to .env)
├── .gitignore                # Excludes .env, venv, DBs, and build artifacts
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py           # FastAPI app, lifespan DB init/seed, middleware
│   │   ├── seed.py           # Idempotent admin, demo user, categories, products
│   │   ├── core/             # config.py (.env loader), database.py, security.py
│   │   ├── middleware/       # SecurityHeadersMiddleware & RateLimitMiddleware
│   │   ├── models/           # User, Category, Product, Review, CartItem, Order, OrderItem
│   │   ├── schemas/          # Pydantic v2 validation schemas
│   │   └── routers/          # auth, catalog, cart, orders, admin
│   └── tests/
│       └── test_api.py       # Pytest suite (security, auth, RBAC, checkout)
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js        # Reads VITE_* variables from root .env
    └── src/
        ├── api/client.js     # Fetch wrapper with automatic JWT refresh retry
        ├── config/env.js     # Frontend .env bindings & currency formatter
        ├── context/          # AuthContext, CartContext, ToastContext
        ├── components/       # Navbar, Footer, ProductCard
        └── pages/            # Home, Shop, ProductDetail, Cart, Checkout, Orders, Auth, Admin
```

---

## Quick Start

### 1. Configure Environment
```bash
cp .env.example .env
```
Update `SECRET_KEY` and `ADMIN_PASSWORD` in `.env` before deploying.

### 2. Run Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs (when `DEBUG=true`): `http://127.0.0.1:8000/docs`

### 3. Run Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
App URL: `http://127.0.0.1:5173`

### 4. Run Tests & Production Build
```powershell
# Backend API & security tests
backend\.venv\Scripts\pytest.exe backend/tests/test_api.py -v

# Frontend production build
cd frontend
npm run build
```

---

## Default Seeded Accounts (Development)

- **Customer**: `alex@shopease.com` / `ShopEase@2026!`
- **Admin**: Configured via `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`
