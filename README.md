# ShopEase — Full-Stack E-Commerce Application

A modern, security-hardened full-stack e-commerce platform built with **FastAPI**, **SQLAlchemy (MySQL)**, and **React (Vite)**, featuring a **Warm Editorial Boutique** UI/UX design system, **SMTP email verification & account activation**, **password reset**, **wishlist**, and centralized `.env` configuration.

---

## UI/UX & Design System

- **Palette**: Deep Forest Emerald (`#0F3D3E`), Terracotta (`#C85A32`), Warm Ivory (`#FAF7F2`), Soft Sand (`#F2ECE1`), Charcoal Ink (`#1C1917`).
- **Typography**: `Instrument Serif` for editorial headlines paired with `Plus Jakarta Sans` for crisp UI and body copy.
- **Pages**:
  - **Home (`/`)**: Editorial hero, value pillars, department showcase, featured signatures.
  - **Collection (`/shop`)**: Category filter pills, search bar, sort selector (`featured`, `price_asc`, `price_desc`, `rating`, `newest`).
  - **Product Detail (`/products/:id`)**: Stock status, quantity selector, customer reviews, and review submission.
  - **Wishlist (`/wishlist`)**: Save favorite products with one click and move them to your shopping bag.
  - **Shopping Bag (`/cart`) & Checkout (`/checkout`)**: Persistent server-side cart, complimentary shipping progress, tax/shipping breakdown, and atomic checkout.
  - **Orders (`/orders`) & Profile (`/profile`)**: Order history with status badges, verified email badge, and profile editor.
  - **Auth (`/auth`, `/verify-email`, `/forgot-password`, `/reset-password`)**: Registration with email activation, resend verification, login, and password reset.
  - **Admin Dashboard (`/admin`)**: Storefront KPIs, inventory management, and order fulfillment status updates.

---

## Database & Security Architecture

- **MySQL Database**: Configured via `.env` (`DB_ENGINE=mysql` with `pymysql`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`). On startup, `ensure_mysql_database()` automatically creates the database (`utf8mb4`) if missing and creates all relational tables (`users`, `categories`, `products`, `reviews`, `cart_items`, `wishlist_items`, `orders`, `order_items`).
- **Email Verification & Account Activation**:
  - New registrations are created as unverified (`is_verified=false`) and receive a signed JWT activation link (`VERIFICATION_TOKEN_EXPIRE_HOURS`) via SMTP TLS (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`).
  - Logins are blocked (`403`) until the user activates their account via `/verify-email`.
  - When `SMTP_ENABLED=false` and `DEBUG=true`, activation and password-reset preview links are returned for local testing.
- **Authentication & RBAC**:
  - Passwords hashed with `bcrypt` (`BCRYPT_ROUNDS` from `.env`) and validated for length + complexity.
  - Stateless JWT access, refresh, email-verification, and password-reset tokens (`PyJWT`) with explicit `type` claim verification.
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
├── .env.example              # Environment template (MySQL, SMTP, JWT, CORS, Vite)
├── .gitignore                # Excludes .env, venv, DBs, and build artifacts
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py           # FastAPI app, lifespan MySQL init/seed, middleware
│   │   ├── seed.py           # Idempotent admin, demo user, categories, products
│   │   ├── core/             # config.py (.env loader), database.py, security.py, email.py
│   │   ├── middleware/       # SecurityHeadersMiddleware & RateLimitMiddleware
│   │   ├── models/           # User, Category, Product, Review, CartItem, WishlistItem, Order, OrderItem
│   │   ├── schemas/          # Pydantic v2 validation schemas
│   │   └── routers/          # auth, catalog, cart, wishlist, orders, admin
│   └── tests/
│       └── test_api.py       # Pytest suite (security, activation, reset, wishlist, RBAC, checkout)
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js        # Reads VITE_* variables from root .env
    └── src/
        ├── api/client.js     # Fetch wrapper with automatic JWT refresh retry
        ├── config/env.js     # Frontend .env bindings & currency formatter
        ├── context/          # AuthContext, CartContext, ToastContext
        ├── components/       # Navbar, Footer, ProductCard
        └── pages/            # Home, Shop, ProductDetail, Wishlist, Cart, Checkout, Orders, Profile, Auth, VerifyEmail, ForgotPassword, ResetPassword, Admin
```

---

## Quick Start

### 1. Configure Environment
```bash
cp .env.example .env
```
- Update `DB_USER`, `DB_PASSWORD`, `DB_NAME` in `.env` for your MySQL 8+ server (`shopease_db` is created automatically on startup).
- Set `SMTP_ENABLED=true` and configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` in `.env`.
- Update `SECRET_KEY` and `ADMIN_PASSWORD` in `.env` before deploying.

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

- **Customer** (pre-verified): `alex@shopease.com` / `ShopEase@2026!`
- **Admin** (pre-verified): Configured via `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`
