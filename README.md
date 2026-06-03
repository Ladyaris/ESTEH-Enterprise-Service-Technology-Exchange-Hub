# 🍔 Food Delivery System — IAE Midterm Project

## Arsitektur
```
Frontend (HTML)
     │
     ▼
API Gateway (port 3000)
     ├──── /api/restaurants ──→ Restaurant Service (port 3001)
     ├──── /api/menus       ──→ Restaurant Service (port 3001)
     └──── /api/orders      ──→ Order Service (port 3002)
                                      │
                            calls Restaurant Service
                            untuk validasi menu & restoran
```

## Tech Stack
- **Backend**: Node.js + Express
- **Database**: MySQL
- **Documentation**: Swagger / OpenAPI 3.0
- **Gateway**: Express + http-proxy-middleware
- **Frontend**: HTML + Vanilla JS

---

## Setup & Cara Menjalankan

### 1. Persiapan Database
Buka MySQL dan jalankan:
```sql
source /path/to/food-delivery/database.sql
```
Atau copy-paste isi file `database.sql` ke MySQL client (Workbench/HeidiSQL/CLI).

Ini akan membuat:
- Database `restaurant_db` beserta tabel + data dummy
- Database `order_db` beserta tabel

### 2. Konfigurasi .env
Edit file `.env` di masing-masing service jika password MySQL kamu bukan kosong:
```
DB_PASSWORD=password_mysql_kamu
```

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

---

## Service Integration (Key Point UTS)
Order Service memanggil Restaurant Service saat:
1. **Validasi restoran** — apakah restoran ada & sedang buka
2. **Validasi setiap menu** — apakah menu ada, tersedia, dan milik restoran tersebut
3. **Ambil nama & harga** — untuk disimpan bersama data order

Kalau Restaurant Service mati → Order Service mengembalikan error 503.

---

## Contoh Request Postman

**POST /api/orders** (via Gateway):
```json
{
  "customer_name": "Budi Santoso",
  "customer_phone": "08123456789",
  "customer_address": "Jl. Kebon Jeruk No. 5, Jakarta",
  "restaurant_id": 1,
  "items": [
    { "menu_id": 1, "quantity": 2 },
    { "menu_id": 2, "quantity": 1 }
  ]
}
```
