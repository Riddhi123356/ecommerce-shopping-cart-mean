# E-commerce Shopping Cart

A full-stack MEAN application for role-based e-commerce management with JWT authentication, product CRUD, cart handling, and search/filtering.

## Stack

- MongoDB for persistence
- Express + Node.js for the REST API
- Angular for the frontend
- Tailwind CSS for the UI styling

## Features

- Secure login and registration with JWT
- Protected routes and admin-only product management
- Product catalog with search, category filter, price filter, and sorting
- Shopping cart with live quantity updates and dynamic totals
- Seeded admin account and starter products

## Project Structure

- `backend/` Express API, MongoDB models, JWT auth, cart and product endpoints
- `frontend/` Angular storefront, auth flow, cart page, and admin dashboard

## Backend Setup

1. Copy `backend/.env.example` to `backend/.env`
2. Make sure MongoDB is running locally
3. Start the API:

```bash
cd backend
npm install
npm run dev
```

The backend defaults to `http://localhost:5000`.

## Frontend Setup

```bash
cd frontend
npm install
npm start
```

The Angular app runs at `http://localhost:4200`.

## Seeded Admin

- Email: `admin@shopcart.local`
- Password: `Admin@123`

These values can be changed with environment variables in `backend/.env`.
