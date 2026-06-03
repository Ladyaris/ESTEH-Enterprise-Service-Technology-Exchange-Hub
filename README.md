# 🍵 ESTEH | Enterprise Service Technology Exchange Hub — IAE Final Project

## Tech Stack
- **Backend**: Node.js + Express
- **Database**: MySQL
- **Documentation**: Swagger / OpenAPI 3.0
- **Gateway**: Express + http-proxy-middleware
- **Frontend**: HTML + Vanilla JS

---

## Cara Run

### 1. Persiapkan Database

### 2. Konfigurasi .env

### 3. Install Dependencies

Buka 3 terminal terpisah:

**Terminal 1 — Restaurant Service:**
```bash
cd restaurant-service
npm install
npm start
```

**Terminal 2 — Order Service:**
```bash
cd order-service
npm install
npm start
```

**Terminal 3 — API Gateway:**
```bash
cd api-gateway
npm install
npm start
```

### 4. Buka Frontend
Buka file `frontend/index.html` langsung di browser.

---

## Endpoint Summary

### Restaurant Service (port 3001)
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| GET    | /restaurants | Semua restoran |
| GET    | /restaurants/:id | Restoran by ID |
| POST   | /restaurants | Tambah restoran |
| PUT    | /restaurants/:id | Update restoran |
| DELETE | /restaurants/:id | Hapus restoran |
| GET    | /menus | Semua menu |
| GET    | /menus/:id | Menu by ID |
| POST   | /menus | Tambah menu |
| PUT    | /menus/:id | Update menu |
| DELETE | /menus/:id | Hapus menu |

### Order Service (port 3002)
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| GET    | /orders | Semua pesanan |
| GET    | /orders/:id | Pesanan by ID |
| POST   | /orders | Buat pesanan baru |
| PATCH  | /orders/:id/status | Update status |
| DELETE | /orders/:id | Hapus pesanan |

### API Gateway (port 3000)
Semua endpoint di atas bisa diakses via gateway dengan prefix `/api/`:
- `GET http://localhost:3000/api/restaurants`
- `POST http://localhost:3000/api/orders`
- dst.

---

## Swagger Docs
- Restaurant Service: http://localhost:3001/api-docs
- Order Service: http://localhost:3002/api-docs
