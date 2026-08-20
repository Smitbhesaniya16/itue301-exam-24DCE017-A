# Library Book Management System

**Course Code:** ITUE301 — Advanced Web Development Frameworks  
**Examination:** Open-Book Practical Examination (Set B)

A full-stack web application designed for managing library books, member profiles, and borrowing records using **React**, **Express.js**, and **MongoDB (Mongoose)**.

---

## 📁 Repository Structure

```
.
├── frontend/             # React frontend app (Vite + React Router)
│   ├── src/
│   │   ├── components/   # Reusable components (BookCard, Navbar)
│   │   ├── pages/        # Page components (HomePage, BooksPage, BorrowPage)
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
├── backend/              # Express REST API backend
│   ├── models/           # Mongoose Schemas (Book, Member, Borrowing)
│   ├── server.js         # REST endpoints & Custom Middleware
│   └── package.json
├── .env.example          # Sample environment variables configuration
├── .env                  # Environment variables file (gitignored)
├── .gitignore
└── README.md             # Setup and running instructions
```

---

## ⚙️ 1. Project Setup & Prerequisites

Ensure Node.js (v18+) and MongoDB are installed on your machine.

---

## 🚀 2. Backend Setup & Run Command

1. Open terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Express server:
   ```bash
   node server.js
   # OR
   npm start
   ```
4. Backend API will run on `http://localhost:5000`.

---

## 💻 3. Frontend Setup & Run Command

1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Frontend will run on `http://localhost:5173`.

---

## 🗄️ 4. MongoDB Setup

1. Make sure MongoDB Community Server is running locally on port `27017` or use MongoDB Atlas connection string.
2. In `.env`, set `MONGO_URI`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/library_db
   ```
3. Upon starting the backend server (`node server.js`), Mongoose automatically connects and seeds initial books data if empty.

---

## 🔑 5. Required Environment Variables

Create `.env` in the root and/or `backend/` directory:

| Variable | Default Value | Description |
|---|---|---|
| `PORT` | `5000` | Port for Express Backend REST Server |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/library_db` | MongoDB Database Connection URI |

---

## 📡 REST API Endpoints Overview

- `GET /api/v1/books` - Retrieve all books (Task 3 & 4)
- `GET /api/v1/borrowings` - Retrieve all borrowing records (Task 3)
- `POST /api/v1/borrowings` - Create a new borrowing record (Task 3 & 5)
- `POST /api/v1/test-validation` - Test endpoint to demonstrate Mongoose schema validation failure formatted cleanly in JSON (Task 5)
