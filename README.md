# Transaction System - Wallet & Orders Backend

A production-ready wallet and orders management system built with Next.js, Prisma, and PostgreSQL.

## 📋 Project Overview

This is a backend-only transaction system that handles:
- **Wallet Management**: Credit and debit operations with full transaction history
- **Order Processing**: Create orders with atomic wallet deduction and external fulfillment API integration

## 🛠 Tech Stack

| Technology | Purpose |
|------------|---------|
| **Next.js 16** | API Routes (App Router) |
| **Prisma 5** | ORM with PostgreSQL database |
| **TypeScript** | Type safety |
| **PostgreSQL** | Production-grade relational database |

## 🏗 Architecture & Scalability

### Layered Structure
```
src/
├── app/api/          # Next.js API Routes (Controllers)
├── lib/              # Business Logic (Services)
│   ├── wallet.ts     # Wallet operations
│   └── orders.ts     # Order operations
├── middleware/       # Request/Response handling
├── types/            # TypeScript type definitions
└── utils/            # Helper functions
```

### Design Patterns Implemented

1. **Atomic Transactions**
   - All money operations use `prisma.$transaction` to ensure data consistency
   - Prevents partial updates and double-spending

2. **Concurrency Handling**
   - Uses atomic increment/decrement operations
   - Uses PostgreSQL row-level locking (SELECT FOR UPDATE) for critical operations
   - Avoids read-then-write race conditions

3. **Money Precision**
   - Stores amounts as integers (smallest currency unit - paise)
   - Avoids floating-point precision issues

4. **Error Handling**
   - Custom error classes for different error types
   - Consistent API response format

5. **Indexing Strategy**
   - Indexes on `clientId`, `relatedOrderId` for fast lookups
   - Optimized for high-volume queries

## 📦 Database Schema

### Models
- **Client**: Customer/consumer entity
- **Wallet**: Stores balance per client
- **WalletLedger**: Transaction history (CREDIT/DEBIT/ORDER_DEBIT)
- **Order**: Order records with status tracking

### Database Indexes
```prisma
@@index([clientId])       // For wallet & order lookups
@@index([relatedOrderId]) // For ledger queries
```

## 🚀 API Endpoints

### Admin Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/wallet/credit` | Credit wallet |
| POST | `/api/admin/wallet/debit` | Debit wallet |

### Client Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Create order |
| GET | `/api/orders/:id` | Get order details |
| GET | `/api/wallet/balance` | Get wallet balance |

## 📝 API Request/Response Examples

### Credit Wallet (Admin)
```bash
POST /api/admin/wallet/credit
{
  "client_id": "client_123",
  "amount": 5000
}

Response:
{
  "client_id": "client_123",
  "balance": 5000
}
```

### Create Order (Client)
```bash
POST /api/orders
Headers: client-id: client_123
{
  "amount": 1000
}

Response:
{
  "id": "order_abc123",
  "client_id": "client_123",
  "amount": 1000,
  "status": "SUCCESS",
  "fulfillment_id": "101",
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

## 🔧 Setup & Running

1. **Configure Database**
   Update `.env.local` with your PostgreSQL connection:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/database"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

4. **Create database tables**
   ```bash
   npx prisma db push
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

## ⚠️ Key Design Decisions

- **Atomicity**: Wallet deductions and order creation happen in a single transaction using `prisma.$transaction`
- **Row-Level Locking**: Uses `SELECT FOR UPDATE` in PostgreSQL for critical balance operations
- **Fulfillment API**: Called after successful payment; order status updated based on response
- **Balance Check**: Verified before any debit operation
- **Client ID**: Passed via `client-id` header (simplified auth)
- **Integer Currency**: All amounts stored as integers (e.g., 5000 = 50.00)

## 🔄 PostgreSQL vs SQLite

This project uses PostgreSQL for production-readiness with:
- **ACID Compliance**: Ensures data integrity
- **Row-Level Locking**: Better concurrency handling
- **Indexing**: Optimized query performance
- **Scalability**: Can handle millions of records

## 🔄 Future Scalability Options

1. **Authentication**: Add JWT-based auth with role-based access
2. **Idempotency**: Add idempotency keys to prevent duplicate orders
3. **Connection Pooling**: Use Prisma Accelerate for high traffic
4. **Caching**: Add Redis for wallet balance caching
5. **Events**: Add event-driven architecture for async fulfillment
6. **Sharding**: Scale horizontally with client-based sharding
