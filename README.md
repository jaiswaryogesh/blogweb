# InkFlow - Modern Full-Stack Blog Platform

A beautiful, premium, and fully responsive blog platform with interactive comments, user dashboard, like/bookmark systems, and a functional admin moderation panel. Built using the **MERN** stack: React (Vite) + Tailwind CSS v4, Node.js + Express, and MongoDB.

---

## 🌟 Key Features

* **Authentication & Profiles**: Secure JWT authentication with BCrypt password hashing. Users can update profiles (username, email, password, and custom avatar).
* **Blog Writing & Publishing**: Draft blog posts using Markdown styling (renders headers, bold/italics, bulleted lists, code blocks, and blockquotes). Supports uploading images as Base64 data or inserting image links.
* **Engagement Engine**: Real-time likes and bookmarking (saved posts listing in user dashboard). Related and trending articles matching category logic.
* **Responsive Layouts**: Premium UI with glassmorphism menus, dark/light theme persistence, loading cards, and micro-interactions.
* **Admin Panel**: Statistics view (total users, posts, comments), user list database controls (ban/unban safety guard rails), and direct post moderation (deleting any post or comment).

---

## 🛠️ Tech Stack

* **Frontend**: React (Vite) + Tailwind CSS v4 + Framer Motion (animations) + Lucide React (icons) + Axios + React Router + React Hot Toast.
* **Backend**: Node.js + Express + MongoDB (Mongoose schemas with text indexes for quick searches) + JWT + Bcryptjs.
* **Local Seeding**: Simple admin seeder script to initialize platform testing.

---

## ⚙️ Project Structure

```
blog/
├── backend/            # Express REST API
│   ├── config/         # DB connection config
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Auth and error middleware
│   ├── models/         # User, Blog, and Comment schemas
│   ├── routes/         # API routes
│   └── scripts/        # Seeder scripts
├── frontend/           # React + Vite client
└── package.json        # Root workspace shortcuts
```

---

## 🚀 Local Installation & Setup

### Prerequisites
* [Node.js](https://nodejs.org/) installed (v16+ recommended).
* [MongoDB](https://www.mongodb.com/) running locally (port `27017`) or a MongoDB Atlas URI connection.

### 1. Install Dependencies
Run this command from the root directory to install packages for both frontend and backend automatically:
```bash
npm run install-all
```

### 2. Configure Environment Variables
Inside the `backend/` folder, create a `.env` file (a preconfigured `.env` is already created for local development):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/blog-platform
JWT_SECRET=super_secret_dev_key_12345
NODE_ENV=development
```

### 3. Seed Default Admin Account
Populate a default admin account to test the admin panel right away:
```bash
npm run seed
```
**Default Admin Credentials:**
* **Email**: `admin@inkflow.com`
* **Password**: `adminpassword123`

### 4. Start Development Servers
Run the backend and frontend in separate terminals:
* **Backend server (running on port `5000`):**
  ```bash
  npm run backend
  ```
* **Frontend client (running on port `5173`):**
  ```bash
  npm run frontend
  ```

---

## ☁️ Deployment Instructions

### Backend (Render Deployment)
1. Sign up on [Render](https://render.com/).
2. Click **New +** and choose **Web Service**.
3. Link your Github repository.
4. Set the following settings:
   * **Root Directory**: `backend`
   * **Build Command**: `npm install`
   * **Start Command**: `npm start`
5. Click **Advanced** and add the environment variables matching your `.env` (ensure `MONGO_URI` connects to your MongoDB Atlas cloud database).

### Frontend (Vercel Deployment)
1. Sign up on [Vercel](https://vercel.com/).
2. Click **Add New** -> **Project** and import your repository.
3. Configure the project settings:
   * **Framework Preset**: `Vite`
   * **Root Directory**: `frontend`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
4. Under **Environment Variables**, add the URL of your Render backend:
   * **Key**: `VITE_API_URL`
   * **Value**: `https://your-render-backend-url.onrender.com/api`
5. Click **Deploy**. Single Page Routing rewrites are handled by the preconfigured `frontend/vercel.json` file.
