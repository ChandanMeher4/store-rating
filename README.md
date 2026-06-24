# 🌟 Store Rating Platform

A modern, full-stack web application built to allow users to rate and review stores registered on the platform. The application features a robust Role-Based Access Control (RBAC) system, splitting functionality securely between **System Administrators**, **Store Owners**, and **Normal Users**.

This project was built as part of a FullStack Intern Coding Challenge. It uses a unique "Neo-Brutalism" design style on the frontend to stand out from generic AI-generated templates.

## 🚀 Tech Stack

- **Frontend:** React.js (via Vite) + TypeScript + Custom Vanilla CSS Modules
- **Backend:** Node.js + Express.js + TypeScript
- **Database:** PostgreSQL (Containerized via Docker)
- **ORM:** Prisma v5
- **Authentication:** JWT (JSON Web Tokens) + bcryptjs

---

## 🔑 Key Features & Roles

### 1. System Administrator
- Has access to an overview dashboard displaying total users, stores, and submitted ratings.
- Can create new stores and assign them to owners.
- Can create new `NORMAL` users, `STORE_OWNER`s, and other `ADMIN`s.

### 2. Store Owner
- Has access to a customized dashboard showing only the stores they own.
- Can view their stores' average ratings.
- Can see a detailed list of all users who have submitted a rating for their stores, including the exact scores given.

### 3. Normal User
- Can register on the platform independently.
- Has a dashboard to view the directory of all stores.
- Can search for specific stores by Name or Address.
- Can submit a rating (1 to 5 stars) for any store, or modify their existing rating.

---

## 🛡️ Strict Validation Rules
As per the assignment requirements, the API enforces strict data validation:
- **Name:** Minimum 20 characters, Maximum 60 characters. *(You must enter a very long name like "Johnathan Bartholomew Doe Sr." to successfully register!)*
- **Password:** 8-16 characters, must include at least one uppercase letter and one special character (e.g. `Password@123`).
- **Address:** Maximum 400 characters.

---

## ⚙️ Local Setup Instructions

Follow these steps to get the project running locally on your machine.

### Prerequisites
- [Node.js](https://nodejs.org/en/) (v18 or higher recommended)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for running the PostgreSQL database)

### 1. Clone the repository
```bash
git clone https://github.com/ChandanMeher4/store-rating.git
cd store-rating
```

### 2. Start the Database
The project uses Docker to quickly spin up a local PostgreSQL instance. From the root directory:
```bash
docker-compose up -d
```

### 3. Setup the Backend
Open a terminal in the `backend` directory:
```bash
cd backend
npm install
```

Ensure your `.env` file in the `backend` directory looks like this:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/store_rating?schema=public"
JWT_SECRET="super_secret_jwt_key_for_development_only"
```

Run the database migrations and seed the initial data:
```bash
npx prisma migrate dev
node prisma/seed.js
```

Start the backend development server:
```bash
npm run dev
```
*(The API will be available at `http://localhost:3000`)*

### 4. Setup the Frontend
Open a new terminal in the `frontend` directory:
```bash
cd frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```
*(The React app will be available at `http://localhost:5173`)*

---

## 🧪 Testing the App (Seed Data)

If you ran `node prisma/seed.js` during setup, the database is already pre-populated with users and stores so you don't have to start from scratch!

You can log in at `http://localhost:5173/login` using any of the following accounts:

**Admin Account:**
- Email: `admin@storerating.com`
- Password: `Admin@123`

**Store Owner Accounts:**
- Email: `owner1@stores.com` or `owner2@stores.com`
- Password: `Owner@123`

**Normal User Accounts:**
- Email: `user1@normal.com` or `user2@normal.com`
- Password: `User@123`

---
*Developed by Chandan Meher.*
