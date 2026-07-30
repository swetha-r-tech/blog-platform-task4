# Blog Platform with Comments

A simple full-stack blogging platform built for the **Thiranex Internship – Task 4**.
Users can register, log in, create/edit/delete blog posts, and comment on posts.

**Author:** Swetha (Swetharajendran406@gmail.com)

---

## ✨ Features

- User registration, login, and JWT-based authentication
- Create, edit, and delete blog posts (only the author can edit/delete their own)
- Comment section on every post (only the comment author can delete their own comment)
- Backend built with RESTful APIs and a real database (SQLite)
- Clean, simple frontend — no build tools required, just open in a browser

---

## 🧱 Tech Stack

| Layer     | Technology                                      |
|-----------|--------------------------------------------------|
| Frontend  | HTML, CSS, Vanilla JavaScript                    |
| Backend   | Node.js, Express.js                              |
| Database  | SQLite (via `better-sqlite3` — no setup needed)  |
| Auth      | JSON Web Tokens (JWT) + bcrypt password hashing  |

---

## 📁 Project Structure

```
blog-platform/
├── backend/
│   ├── server.js              # App entry point
│   ├── package.json
│   ├── .env.example           # Copy to .env before running
│   ├── db/
│   │   ├── database.js        # DB connection + table creation
│   │   └── blog.db            # Created automatically on first run
│   ├── middleware/
│   │   └── auth.js            # JWT verification middleware
│   └── routes/
│       ├── auth.js            # /api/auth (register, login)
│       ├── posts.js           # /api/posts (CRUD)
│       └── comments.js        # /api/comments (add, delete)
│
└── frontend/
    ├── index.html              # Home page / post feed
    ├── login.html
    ├── register.html
    ├── create-post.html
    ├── edit-post.html
    ├── post.html                # Single post + comments
    ├── css/
    │   └── style.css
    └── js/
        ├── api.js               # fetch() wrapper for API calls
        ├── auth.js              # Session/localStorage + navbar logic
        ├── main.js              # Home page logic
        └── post.js              # Single post + comments logic
```

---

## 🚀 How to Run It

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set a `JWT_SECRET` (any random long string works, e.g. `mySuperSecret123!`).

Start the server:

```bash
npm start
```

You should see:
```
✅ Server running on http://localhost:5000
```

The SQLite database file (`blog.db`) will be created automatically the first time you run it — no manual database setup needed.

### 2. Frontend Setup

The frontend is plain HTML/CSS/JS, so you don't need to install anything. Just open
`frontend/index.html` directly in your browser, **or** (recommended, avoids CORS quirks)
serve it with a simple local server:

```bash
cd frontend
npx serve .
```
or, if you have Python installed:
```bash
cd frontend
python3 -m http.server 5500
```
Then visit `http://localhost:5500` in your browser.

> Make sure the backend (step 1) is running at the same time — the frontend calls it at
> `http://localhost:5000/api`. If you run the backend on a different port, update
> `API_BASE_URL` in `frontend/js/api.js`.

---

## 🔌 API Reference

### Auth
| Method | Endpoint             | Description         | Auth required |
|--------|-----------------------|----------------------|----------------|
| POST   | `/api/auth/register`  | Create a new account | No             |
| POST   | `/api/auth/login`     | Log in               | No             |

### Posts
| Method | Endpoint          | Description                     | Auth required |
|--------|-------------------|----------------------------------|----------------|
| GET    | `/api/posts`      | List all posts                  | No             |
| GET    | `/api/posts/:id`  | Get one post + its comments      | No             |
| POST   | `/api/posts`      | Create a post                   | Yes            |
| PUT    | `/api/posts/:id`  | Edit a post (author only)       | Yes            |
| DELETE | `/api/posts/:id`  | Delete a post (author only)     | Yes            |

### Comments
| Method | Endpoint                | Description                          | Auth required |
|--------|--------------------------|----------------------------------------|----------------|
| POST   | `/api/comments/:postId`  | Add a comment to a post               | Yes            |
| DELETE | `/api/comments/:id`      | Delete a comment (comment author only)| Yes            |

For authenticated requests, send the JWT token returned from login/register as:
```
Authorization: Bearer <token>
```

---

## 📚 What This Project Demonstrates (Task Learning Outcomes)

- Full-stack development: connecting a frontend to a backend REST API
- User authentication and authorization (JWT + password hashing with bcrypt)
- CRUD operations backed by a relational database
- Content management (create/edit/delete posts) and user interaction (comments)
- Clean project structure separating routes, middleware, and database logic

---

## 🛠️ Possible Improvements (Optional Extensions)

- Add pagination for the post feed
- Add a "like" feature on posts/comments
- Add rich text/markdown support for post content
- Add image upload support for posts
- Deploy backend (Render/Railway) and frontend (Netlify/Vercel) for a live demo link

---

Built as part of the Thiranex Skill Development & Future Tech internship program.
