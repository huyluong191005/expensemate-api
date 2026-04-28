# ExpenseMate API

ExpenseMate API is a simple MVP backend for personal income, expense, category, budget, and reporting workflows.

## Tech Stack

- Node.js
- TypeScript
- Express
- Prisma
- PostgreSQL
- JWT
- bcrypt
- Zod

## Features

- Health check endpoint
- Register, login, refresh, logout, and current-user auth endpoints
- JWT access tokens and refresh token rotation
- Hashed passwords and hashed refresh tokens
- Authenticated category CRUD
- Authenticated transaction CRUD with filtering, sorting, and pagination
- Authenticated budget CRUD with spent, remaining, and usage calculations
- Monthly summary, category breakdown, and cash-flow reports

## Folder Structure

```text
prisma/
  schema.prisma
src/
  app.ts
  main.ts
  config/
  database/
  common/
    errors/
    middleware/
    utils/
    validators/
  modules/
    auth/
    budgets/
    categories/
    reports/
    transactions/
```

## Environment Variables

Use `.env.example` as the template when you are ready to add real values.

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://username:password@host/expensemate?sslmode=require"
JWT_ACCESS_SECRET="change_me_access_secret"
JWT_REFRESH_SECRET="change_me_refresh_secret"
ACCESS_TOKEN_TTL="15m"
REFRESH_TOKEN_TTL="7d"
BCRYPT_SALT_ROUNDS=10
```

## Setup Without Docker

1. Install dependencies:

```bash
npm install
```

2. Create a local PostgreSQL database named `expensemate`, or choose your own name.

3. When ready, create a real `.env` from the example and replace placeholder values:

```powershell
Copy-Item .env.example .env
```

4. Generate Prisma Client:

```bash
npm run prisma:generate
```

5. Run the first migration:

```bash
npm run prisma:migrate
```

6. Start the development server:

```bash
npm run dev
```

## Commands

```bash
npm run dev              # Start API in watch mode
npm run build            # Compile TypeScript to dist
npm start                # Run compiled API
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Create/apply a local Prisma migration
npm run prisma:studio    # Open Prisma Studio
```

## API Endpoints

### Health

- `GET /health`

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

### Categories

- `POST /categories`
- `GET /categories`
- `GET /categories/:id`
- `PATCH /categories/:id`
- `DELETE /categories/:id`

### Transactions

- `POST /transactions`
- `GET /transactions`
- `GET /transactions/:id`
- `PATCH /transactions/:id`
- `DELETE /transactions/:id`

`GET /transactions` supports `page`, `limit`, `type`, `categoryId`, `from`, `to`, `keyword`, `sortBy`, and `sortOrder`.

### Budgets

- `POST /budgets`
- `GET /budgets`
- `GET /budgets/:id`
- `PATCH /budgets/:id`
- `DELETE /budgets/:id`

### Reports

- `GET /reports/monthly-summary?month=YYYY-MM`
- `GET /reports/category-breakdown?month=YYYY-MM`
- `GET /reports/cash-flow?from=YYYY-MM-DD&to=YYYY-MM-DD`

## Sample Requests

Register:

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Alex\",\"email\":\"alex@example.com\",\"password\":\"password123\"}"
```

Login:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"alex@example.com\",\"password\":\"password123\"}"
```

Create an expense category:

```bash
curl -X POST http://localhost:3000/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -d "{\"name\":\"Groceries\",\"type\":\"EXPENSE\"}"
```

Create a transaction:

```bash
curl -X POST http://localhost:3000/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -d "{\"categoryId\":\"CATEGORY_ID\",\"type\":\"EXPENSE\",\"amount\":45.5,\"note\":\"Weekly groceries\",\"transactionDate\":\"2026-04-28\"}"
```

List transactions:

```bash
curl "http://localhost:3000/transactions?page=1&limit=10&type=EXPENSE&sortBy=transactionDate&sortOrder=desc" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

Create a budget:

```bash
curl -X POST http://localhost:3000/budgets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -d "{\"categoryId\":\"CATEGORY_ID\",\"month\":\"2026-04\",\"limitAmount\":500}"
```

Monthly summary:

```bash
curl "http://localhost:3000/reports/monthly-summary?month=2026-04" \
  -H "Authorization: Bearer ACCESS_TOKEN"
```
