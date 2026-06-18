# Inventory & Order Management System

A production-ready, fully containerized full-stack application for managing
**products, customers, orders and inventory tracking**.

| Layer    | Technology              |
| -------- | ----------------------- |
| Frontend | React (Vite) + Axios    |
| Backend  | Python + FastAPI        |
| Database | PostgreSQL              |
| Infra    | Docker + Docker Compose |

---

## Table of Contents

1. [Features](#features)
2. [Architecture](#architecture)
3. [Project Structure](#project-structure)
4. [Quick Start (Docker Compose)](#quick-start-docker-compose)
5. [Local Development (without Docker)](#local-development-without-docker)
6. [API Reference](#api-reference)
7. [Business Rules](#business-rules)
8. [Environment Variables](#environment-variables)
9. [Deployment](#deployment)
10. [Building & Publishing the Docker Image](#building--publishing-the-docker-image)

---

## Features

- **Product management** — create, list, view, update and delete products.
- **Customer management** — create, list, view and delete customers.
- **Order management** — create multi-item orders, view, view details and delete (with stock restore).
- **Dashboard** — totals for products, customers and orders, plus a low-stock list.
- **Validation & error handling** — server-side validation with appropriate HTTP status codes.
- **Responsive UI** — works on desktop and mobile.

---

## Architecture

```
┌──────────────┐        ┌──────────────┐        ┌──────────────┐
│   Frontend   │  HTTP  │   Backend    │  SQL   │  PostgreSQL  │
│ React + Nginx│ ─────► │   FastAPI    │ ─────► │   Database   │
│  (port 3000) │        │  (port 8000) │        │  (port 5432) │
└──────────────┘        └──────────────┘        └──────────────┘
```

---

## Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── routers/         # products, customers, orders, dashboard
│   │   ├── config.py        # env-driven settings
│   │   ├── database.py      # SQLAlchemy engine + session
│   │   ├── models.py        # ORM models + constraints
│   │   ├── schemas.py       # Pydantic request/response models
│   │   └── main.py          # FastAPI app + CORS + routing
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/client.js     # Axios instance + error helper
│   │   ├── components/       # Layout, Alert
│   │   ├── pages/            # Dashboard, Products, Customers, Orders
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .dockerignore
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Quick Start (Docker Compose)

> Requires Docker Desktop (or Docker Engine + Compose plugin).

```bash
# 1. Copy the environment template and edit credentials.
cp .env.example .env

# 2. Build and start all three services.
docker compose up --build
```

Once the containers are healthy:

| Service       | URL                          |
| ------------- | ---------------------------- |
| Frontend      | http://localhost:3000        |
| Backend API   | http://localhost:8000        |
| API Docs      | http://localhost:8000/docs   |
| PostgreSQL    | localhost:5432               |

Stop everything with `docker compose down` (add `-v` to also drop the database volume).

---

## Local Development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt

# Point to a running PostgreSQL instance.
export DATABASE_URL="postgresql+psycopg://postgres:postgres@localhost:5432/inventory"

uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
# Set the backend URL the app should call.
echo "VITE_API_URL=http://localhost:8000" > .env
npm run dev
```

The dev server runs on http://localhost:5173.

---

## API Reference

Base URL: `http://localhost:8000`

### Products

| Method | Endpoint         | Description            |
| ------ | ---------------- | ---------------------- |
| POST   | `/products`      | Create a product       |
| GET    | `/products`      | List all products      |
| GET    | `/products/{id}` | Get a product by id    |
| PUT    | `/products/{id}` | Update a product       |
| DELETE | `/products/{id}` | Delete a product       |

**Create product body**

```json
{ "name": "Wireless Mouse", "sku": "WM-001", "price": 19.99, "quantity": 100 }
```

### Customers

| Method | Endpoint          | Description           |
| ------ | ----------------- | --------------------- |
| POST   | `/customers`      | Create a customer     |
| GET    | `/customers`      | List all customers    |
| GET    | `/customers/{id}` | Get a customer by id  |
| DELETE | `/customers/{id}` | Delete a customer     |

**Create customer body**

```json
{ "full_name": "Jane Doe", "email": "jane@example.com", "phone": "+1 555 123 4567" }
```

### Orders

| Method | Endpoint       | Description                       |
| ------ | -------------- | -------------------------------- |
| POST   | `/orders`      | Create an order                  |
| GET    | `/orders`      | List all orders                  |
| GET    | `/orders/{id}` | Get an order with line items     |
| DELETE | `/orders/{id}` | Delete/cancel order, restock     |

**Create order body**

```json
{
  "customer_id": 1,
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 3, "quantity": 1 }
  ]
}
```

The server computes `total_amount` automatically.

### Dashboard

| Method | Endpoint     | Description                |
| ------ | ------------ | ------------------------- |
| GET    | `/dashboard` | Summary counts + low stock |

Interactive docs are always available at `/docs` (Swagger) and `/redoc`.

---

## Business Rules

The backend enforces the following rules:

- **Unique product SKU** — duplicate SKUs return `409 Conflict`.
- **Unique customer email** — duplicate emails return `409 Conflict`.
- **Non-negative quantity** — enforced by validation and a DB check constraint.
- **Inventory validation** — an order is rejected with `400 Bad Request` if any
  product has insufficient stock.
- **Automatic stock reduction** — placing an order decrements product stock.
- **Stock restoration** — deleting an order returns the reserved quantities to stock.
- **Automatic total** — the order total is calculated server-side from current prices.
- **Proper status codes** — `201` create, `204` delete, `404` not found, `400`/`409` validation.

---

## Environment Variables

### Root (`.env`, consumed by Docker Compose)

| Variable              | Description                                  |
| --------------------- | -------------------------------------------- |
| `POSTGRES_USER`       | Database user                                |
| `POSTGRES_PASSWORD`   | Database password                            |
| `POSTGRES_DB`         | Database name                                |
| `CORS_ORIGINS`        | Allowed origins (`*` or comma-separated)     |
| `LOW_STOCK_THRESHOLD` | Stock level under which products are "low"   |
| `VITE_API_URL`        | Backend URL baked into the frontend build    |

### Backend

| Variable              | Default                                                         |
| --------------------- | -------------------------------------------------------------- |
| `DATABASE_URL`        | `postgresql+psycopg://postgres:postgres@db:5432/inventory`     |
| `CORS_ORIGINS`        | `*`                                                            |
| `LOW_STOCK_THRESHOLD` | `10`                                                           |

### Frontend

| Variable       | Default                 |
| -------------- | ----------------------- |
| `VITE_API_URL` | `http://localhost:8000` |

No credentials are hardcoded anywhere — all are supplied through environment variables.

---

## Deployment

### Database (free PostgreSQL)

Create a free PostgreSQL instance (e.g. **Render PostgreSQL**, **Railway**, **Neon**,
or **Supabase**) and copy its connection string. Convert the scheme to the psycopg
driver form, e.g.:

```
postgresql+psycopg://USER:PASSWORD@HOST:PORT/DBNAME
```

### Backend (Render / Railway / Fly.io)

1. Push this repository to GitHub.
2. Create a new **Web Service** from the `backend/` directory (Docker runtime).
3. Set environment variables:
   - `DATABASE_URL` → your hosted PostgreSQL connection string
   - `CORS_ORIGINS` → your deployed frontend URL (e.g. `https://your-app.vercel.app`)
   - `LOW_STOCK_THRESHOLD` → `10`
4. The container starts with `uvicorn app.main:app --host 0.0.0.0 --port 8000`.
   On platforms that inject a `$PORT`, set the start command to
   `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

### Frontend (Vercel / Netlify)

1. Import the repository and set the project root to `frontend/`.
2. Build command: `npm run build` — Output directory: `dist`.
3. Add environment variable `VITE_API_URL` → your deployed backend URL
   (e.g. `https://your-backend.onrender.com`).
4. Deploy. The build bakes the backend URL into the static bundle.

> After deploying the frontend, update the backend `CORS_ORIGINS` to the
> frontend's public URL so the browser is allowed to call the API.

---

## Building & Publishing the Docker Image

Build and push the backend image to Docker Hub:

```bash
# Build
docker build -t YOUR_DOCKERHUB_USERNAME/inventory-backend:latest ./backend

# Log in and push
docker login
docker push YOUR_DOCKERHUB_USERNAME/inventory-backend:latest
```

The frontend image can be built the same way:

```bash
docker build \
  --build-arg VITE_API_URL=https://your-backend-url \
  -t YOUR_DOCKERHUB_USERNAME/inventory-frontend:latest ./frontend
```

---

## Submission Checklist

- [ ] GitHub repository (frontend + backend)
- [ ] Docker Hub image link for the backend
- [ ] Live frontend URL
- [ ] Live backend API URL
