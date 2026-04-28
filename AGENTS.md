# AGENTS.md

## Project

ExpenseMate API is a backend intern portfolio project.

It is a REST API for personal finance tracking. Users can register, login, manage categories, manage transactions, create monthly budgets, and view spending reports.

## Current Goal

Build the MVP first.

Do not worry about Docker, WSL, Ubuntu, Redis, BullMQ, deployment, CI/CD, or advanced tests.

Real DATABASE_URL and JWT secrets will be added later. For now, create `.env.example` only.

## Tech Stack

- Node.js
- TypeScript
- Express
- PostgreSQL
- Prisma
- JWT
- Zod
- bcrypt

## Do Not Use

- Docker
- WSL
- Ubuntu
- Redis
- BullMQ
- MongoDB
- MySQL
- NestJS

## Coding Rules

- Use TypeScript.
- Use Express.
- Use Prisma for database access.
- Use PostgreSQL as the database.
- Use Zod for request validation.
- Use JWT for authentication.
- Use bcrypt for password hashing.
- Keep controllers thin.
- Put business logic in services.
- Put validation schemas in schema files.
- Do not hardcode secrets.
- Read environment variables from process.env.
- Do not create a real `.env` file.
- Create `.env.example` only.
- Never return passwordHash in API responses.
- Never log passwords, tokens, or DATABASE_URL.
- Protected endpoints must require Bearer token.
- Users can only access their own data.
- Keep code simple and understandable.

## Folder Structure

Use this structure:

src/
  modules/
    auth/
    categories/
    transactions/
    budgets/
    reports/
  common/
    middleware/
    errors/
    validators/
    utils/
  config/
  database/
  app.ts
  main.ts

Each feature should be split into route, controller, service, and validation files.

Example:

src/modules/auth/
  auth.routes.ts
  auth.controller.ts
  auth.service.ts
  auth.schemas.ts

Meaning:

- routes.ts: define API paths
- controller.ts: handle request and response
- service.ts: contain business logic
- schemas.ts: validate input data

## Required Endpoints

Health:
- GET /health

Auth:
- POST /auth/register
- POST /auth/login
- POST /auth/refresh
- POST /auth/logout
- GET /auth/me

Categories:
- POST /categories
- GET /categories
- GET /categories/:id
- PATCH /categories/:id
- DELETE /categories/:id

Transactions:
- POST /transactions
- GET /transactions
- GET /transactions/:id
- PATCH /transactions/:id
- DELETE /transactions/:id

GET /transactions must support:
- page
- limit
- type
- categoryId
- from
- to
- keyword
- sortBy
- sortOrder

Budgets:
- POST /budgets
- GET /budgets
- GET /budgets/:id
- PATCH /budgets/:id
- DELETE /budgets/:id

Budget response should include:
- spentAmount
- remainingAmount
- usagePercentage

Reports:
- GET /reports/monthly-summary?month=YYYY-MM
- GET /reports/category-breakdown?month=YYYY-MM
- GET /reports/cash-flow?from=YYYY-MM-DD&to=YYYY-MM-DD

## Database Models

Use Prisma models:
- User
- RefreshToken
- Category
- Transaction
- Budget

Enums:
- CategoryType: INCOME, EXPENSE
- TransactionType: INCOME, EXPENSE

User fields:
- id
- email unique
- name
- passwordHash
- createdAt
- updatedAt

RefreshToken fields:
- id
- userId
- tokenHash
- expiresAt
- revokedAt
- createdAt

Category fields:
- id
- userId
- name
- type
- color optional
- icon optional
- createdAt
- updatedAt

Category rules:
- Unique per userId + name + type.

Transaction fields:
- id
- userId
- categoryId
- amount Decimal
- type
- note optional
- paymentMethod optional
- transactionDate
- createdAt
- updatedAt

Transaction rules:
- Transaction type must match category type.
- User can only use their own categories.

Budget fields:
- id
- userId
- categoryId
- month string
- limitAmount Decimal
- createdAt
- updatedAt

Budget rules:
- Month format is YYYY-MM.
- Unique per userId + categoryId + month.
- Budget can only be created for EXPENSE categories.

## Environment Variables

Create `.env.example` with:

NODE_ENV=development
PORT=3000

DATABASE_URL="postgresql://username:password@host/expensemate?sslmode=require"

JWT_ACCESS_SECRET="change_me_access_secret"
JWT_REFRESH_SECRET="change_me_refresh_secret"
ACCESS_TOKEN_TTL="15m"
REFRESH_TOKEN_TTL="7d"

## Error Format

Use this format:

{
  "message": "Error message",
  "code": "ERROR_CODE"
}

For validation errors:

{
  "message": "Validation failed",
  "errors": []
}

## README

README should include:
- Project overview
- Tech stack
- Features
- Folder structure
- Environment variables
- How to install dependencies
- How to run Prisma generate
- How to run migration later
- How to run dev server
- API endpoint list
- Sample requests