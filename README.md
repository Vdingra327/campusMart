# 🚀 CampusMart – College Marketplace System

> A full-stack MERN web application that enables college students to buy and sell second-hand academic items within their campus community.

⚠️ **Note:** CampusMart is NOT an e-commerce platform.  
It connects buyers and sellers directly without processing payments.

---

## 📌 Problem Statement

Students often need to:
- Sell old books, notes, electronics, or furniture
- Buy affordable second-hand academic resources

CampusMart provides a **secure, moderated peer-to-peer marketplace** exclusively for campus use.

---

## 🛠 Tech Stack

### 🔹 Frontend
- React (Vite)
- React Router
- Axios
- Tailwind CSS
- Context API

### 🔹 Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt
- Multer

---

## 🏗 System Architecture

```text
React (Client)
      ↓
Axios API Calls
      ↓
Express Server (Node.js)
      ↓
Mongoose Models
      ↓
MongoDB Database
🔐 Authentication & Security
Password hashing using bcrypt

JWT-based authentication

Protected backend routes

Admin-only middleware

Role-based authorization

Input validation & error handling

📦 Core Features
👤 User
Register & Login

Upload products (max 5 images)

Edit / Delete own listings

Mark product as sold

Search & filter listings

Express interest in products

Report inappropriate listings

🛡 Admin
Dashboard with platform statistics

Approve / Reject product listings

Delete inappropriate products

Block / Unblock users

Manage reports

🗄 Database Schema (Simplified)
// User Schema
{
  name: String,
  email: String,
  phone: String,
  password: String,
  role: "user" | "admin",
  isBlocked: Boolean
}

// Product Schema
{
  title: String,
  description: String,
  category: String,
  condition: String,
  price: Number,
  images: [String],
  seller: ObjectId,
  status: "pending" | "approved" | "sold"
}
📁 Project Structure
CampusMart/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── context/
    │   └── services/
⚙️ Installation
1️⃣ Clone Repository
git clone https://github.com/yourusername/campusmart.git
cd campusmart
2️⃣ Backend Setup
cd backend
npm install
Create .env file:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
Run backend:

npm run dev
3️⃣ Frontend Setup
cd frontend
npm install
npm run dev
📱 Responsive Design
Mobile-first layout

Optimized for Desktop, Tablet & Smartphone

Clean UI using Tailwind CSS

👨‍💻 Author
Vansh Dhingra
B.Tech CSE
GitHub: https://github.com/Vdhingra327
LinkedIn: www.linkedin.com/in/vansh-dhingra-82b80a380
