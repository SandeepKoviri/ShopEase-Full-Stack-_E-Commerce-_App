# ShopEase — Full-Stack E-Commerce Application

A modern, security-hardened full-stack e-commerce platform built with **FastAPI**, **SQLAlchemy**, and **React (Vite)** featuring a warm editorial UI/UX design system.

## Architecture

- **Backend (`backend/`)**: FastAPI REST API with SQLAlchemy ORM, Pydantic v2 validation, JWT authentication (access + refresh tokens), bcrypt password hashing, RBAC (`customer` / `admin`), security headers middleware, and auth rate limiting.
- **Database**: SQLite by default (`shopease.db`) with PostgreSQL-compatible `DATABASE_URL` via `.env`, storing `users`, `categories`, `products`, `cart_items`, `orders`, `order_items`, and `reviews`.
- **Frontend (`frontend/`)**: React 18 + Vite single-page application with a bespoke warm-editorial color palette (deep forest `#0F3D3E`, terracotta `#C85A32`, warm ivory `#FAF7F2`, charcoal `#1C1917`), responsive layout, persistent cart, checkout flow, order history, and an admin management dashboard.

## Security Highlights

- Environment-driven secrets via `.env` (`.env` is gitignored; `.env.example` provided).
- Password hashing using `bcrypt` with strong password validation rules.
- Stateless JWT access & refresh tokens with explicit token-type verification.
- Strict CORS origin allowlist loaded from `.env`.
- HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Content-Security-Policy`).
- Sliding-window rate limiting on authentication endpoints.
- Server-side price calculation and atomic stock deduction during order checkout.

## Quick Start

### 1. Environment Setup
```bash
cp .env.example .env
# Update SECRET_KEY and ADMIN_PASSWORD in .env before production use
```

### 2. Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
