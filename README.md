# 📚 Library Management - User Registration (Express + MySQL)

A very simple full‑stack app where users register with **Name, Email, Phone, Profile Picture**.  
It sends a **registration confirmation email** using **Nodemailer**, stores data in **MySQL**, and exposes **REST API** endpoints.  
Frontend is **HTML5 + TailwindCSS + Vanilla JS**. File uploads handled with **Multer** (stored locally in `/uploads`).

## 🚀 Quick Start

### 1) Requirements
- Node.js 18+
- MySQL Server
- A mailbox for sending email (e.g., Gmail with App Password)

### 2) Database
```sql
-- Run this in MySQL
SOURCE backend/schema.sql;
```

### 3) Configure Env
Copy and edit env file:
```bash
cd backend
cp .env.example .env
# open .env and configure DB + Mail settings
```

### 4) Install & Run
```bash
cd backend
npm install
npm run dev   # uses nodemon
# or: npm start
```

Server runs on: `http://localhost:4000`  
Frontend: `http://localhost:4000/`  
Uploaded images served from: `http://localhost:4000/uploads/...`

## 📫 Email
This uses Nodemailer. For Gmail, enable **2‑Step Verification** and create an **App Password**.  
Set `MAIL_USER`, `MAIL_PASS`, and other mail vars in `.env`.

## 🔌 REST API
Base path: `/api/users`

- `GET /api/users` → list all users
- `GET /api/users/:id` → get one
- `POST /api/users` → create (multipart/form-data: name, email, phone, profilePicture)
- `PUT /api/users/:id` → update (multipart/form-data, any of: name, email, phone, profilePicture)
- `DELETE /api/users/:id` → remove

### Example with curl
```bash
# Create
curl -X POST http://localhost:4000/api/users   -F "name=Alice" -F "email=alice@example.com" -F "phone=9876543210"   -F "profilePicture=@/path/to/avatar.png"

# Update name only
curl -X PUT http://localhost:4000/api/users/1   -F "name=Alice Johnson"

# Delete
curl -X DELETE http://localhost:4000/api/users/1
```

## 🧪 Testing APIs
Use **Postman** or **Thunder Client** (VS Code extension).  
Set content type to **multipart/form-data** for POST/PUT with files.

## 🗂️ Project Structure
```
backend/
  src/
    config/
      db.js          # MySQL pool
      mailer.js      # nodemailer transporter + email helper
    controllers/
      users.controller.js
    routes/
      users.routes.js
    server.js        # Express app
  uploads/           # profile pictures (served statically)
  .env.example
  schema.sql
  package.json

frontend/
  public/
    index.html
    js/
      users.js
```

## 🧹 Notes
- Multer validates file type and limits max size to **3MB**.
- On update, old profile picture file is deleted if replaced.
- Error handling included; duplicate emails will return an error from MySQL.
- Keep `backend/uploads` writable.

## 📦 Deploy / GitHub
- Initialize git in project root or backend folder:
  ```bash
  git init
  git add .
  git commit -m "Library user registration app"
  git branch -M main
  git remote add origin <your-github-repo-url>
  git push -u origin main
  ```

## 📝 License
MIT
