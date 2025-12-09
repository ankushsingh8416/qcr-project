# QSR Waiter Backend

A RESTful backend service for managing a Quick Service Restaurant (QSR) waiter workflow, including authentication, QR-based login, tables, floors, menu, and orders. Built with Node.js, TypeScript, Express, and PostgreSQL.

***

## Features

- Waiter authentication (JWT)
- QR-code based login (generate + verify)
- Floors and tables management
- Menu categories and items
- Orders with items, status workflow, and totals
- “My tables” and “My orders” for logged-in waiter
- PostgreSQL with migrations and basic seeding
- Centralized error and response format

***

## Tech Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Framework:** Express
- **Database:** PostgreSQL
- **Auth:** JWT
- **Migrations/Seed:** Custom scripts or migration tool (adjust to your setup)
- **Dev tools:** ts-node, nodemon, ESLint



## Getting Started

### 1. Prerequisites

- Node.js (LTS recommended)
- PostgreSQL running locally or in Docker
- npm or yarn

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Variables

Create a `.env` file in the project root:

```env
# App
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=qsr_db

# JWT
JWT_SECRET=super_secret_jwt_key
JWT_EXPIRES_IN=7d

# QR token config (example)
QR_TOKEN_EXPIRY_MINUTES=5
```

Update values according to your environment.

### 4. Database Setup

Create the database:

```bash
createdb qsr_db
# or via psql / pgAdmin
```

Run migrations (adjust command to your scripts):

```bash
npm run migrate
```

Run seed data (to create demo waiter, floors, tables, menu items):

```bash
npm run seed
```

***

## Running the Server

### Development

```bash
npm run dev
```

This typically runs `ts-node` + `nodemon` and starts the API on:

```text
http://localhost:3000/api
```

### Production Build

```bash
npm run build
npm start
```

***

## API Overview

Base URL:

```text
http://localhost:3000/api
```

### Auth

- `POST /api/auth/login`  
  Body: `{ "username": "waiter1", "password": "password123" }`  
  Returns JWT token and waiter info.

- `POST /api/auth/qr/generate`  
  Protected (requires Authorization: Bearer token).  
  Generates a QR login token for the current waiter.

- `POST /api/auth/qr/generate-public` *(optional, if implemented)*  
  Public endpoint to generate a QR token (mapped internally to a waiter).

- `POST /api/auth/qr/verify`  
  Body: `{ "token": "qr_token_here" }`  
  Verifies QR token and returns a JWT + waiter profile.

- `GET /api/auth/profile`  
  Protected. Returns current waiter profile from JWT.

### Floors

- `GET /api/floors`  
  List all floors.

### Tables

- `GET /api/tables`  
  List all tables, optionally filtered by floor.

- `GET /api/tables/my-tables`  
  Protected. Returns tables assigned to current waiter.

- `POST /api/tables/:id/assign`  
  Protected. Assigns table to current waiter.

- `DELETE /api/tables/:id/unassign`  
  Protected. Unassigns table.

### Menu

- `GET /api/menu/categories`  
  List menu categories.

- `GET /api/menu/items`  
  List all menu items, with `category_id` etc.

### Orders

- `GET /api/orders/my-orders`  
  Protected. Orders created by the current waiter.

- `GET /api/orders/:id`  
  Protected.


  github - ["https://github.com/ankushsingh8416/qcr-project.git"]
  email - [ankushsingh8416@gmail.com]
  mobile - [9801516770]