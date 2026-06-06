# 🛒 POS Malin Store Backend

REST API ສຳລັບລະບົບ POS Malin Store

## 📦 Stack

- **Node.js** + **Express** (ES Module)
- **Sequelize ORM** + **MySQL**
- **JWT** (Access 15m + Refresh 7d httpOnly cookie)
- **Multer** (file upload)
- **Joi** validation
- **bcryptjs**

## 🏗️ Architecture Pattern

```
Controller → Repository → Model
   (logic)     (DB only)   (Sequelize)
```

## 🚀 Installation

```bash
# 1. Install dependencies
npm install

# 2. Setup .env (copy from .env.example)
cp .env.example .env

# 3. Import database
mysql -u root -p pos_malin_store < pos_malin_store.sql

# 4. Run dev server
npm run dev
```

## 📂 Folder Structure

```
src/
├── config/          # DB, JWT, Multer
├── models/          # Sequelize models + associations
├── repositories/    # DB queries (Sequelize ORM only)
├── controllers/     # Business logic
├── routes/          # API endpoints
├── middlewares/     # authJwt, validate, upload, error
├── validations/     # Joi schemas
├── utils/           # response, pagination, jwt, bcrypt
├── services/        # Complex business logic
└── app.js           # Express app
```

## 🔐 Authentication Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/auth/login` | ເຂົ້າສູ່ລະບົບ | ❌ |
| POST | `/api/auth/refresh-token` | ຂໍ Token ໃໝ່ | ❌ |
| POST | `/api/auth/logout` | ອອກຈາກລະບົບ | ❌ |
| GET | `/api/auth/me` | ຂໍ້ມູນຜູ້ໃຊ້ປັດຈຸບັນ | ✅ |
| PUT | `/api/auth/change-password` | ປ່ຽນລະຫັດຜ່ານ | ✅ |

### Login Body

```json
{
  "phone_number": "020-12345678",
  "password": "yourpassword",
  "user_type": "employee"  // ຫຼື "customer"
}
```

### Response Format

```json
{
  "success": true,
  "message": "ເຂົ້າສູ່ລະບົບສຳເລັດ",
  "data": {
    "accessToken": "eyJhbG...",
    "user": { ... }
  }
}
```

## 📋 Standard Response

**Success:**
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

**Pagination:**
```json
{
  "success": true,
  "message": "...",
  "data": [ ... ],
  "pagination": {
    "totalItems": 100,
    "totalPages": 10,
    "currentPage": 1,
    "limit": 10
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "...",
  "errors": [ ... ]
}
```
