# Volts Technologies – Backend, Auth & Hosting Guide (Explanation Only)

This document explains how to build and host the Volts backend in a professional way: architecture, authentication, and hosting. **No implementation** – concepts and decisions only.

---

## 1. What the Backend Must Support (From Your Figma)

From your dashboard design, the backend needs to support:

| Area           | What the UI Does                                                               | What the Backend Must Provide                          |
| -------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------ |
| **Auth**       | Sign in, Sign out, “Bakel Bakel Admin”                                         | Login, session/token, current user, role (e.g. admin)  |
| **E‑commerce** | Product list, Add/Edit/Delete product, search/filter, categories, image upload | CRUD for products, categories, file storage for images |
| **Courses**    | Course list, Add/Edit course, outline, lessons, price, image                   | CRUD for courses (and lessons if separate)             |
| **Bundles**    | Create bundle, pick courses, name, discounted price                            | CRUD for bundles; link bundles ↔ courses               |
| **Dashboard**  | Overview, counts, “recently added”                                             | Aggregate APIs (counts, recent items)                  |
| **Chats**      | Chats in sidebar                                                               | Optional: chat API or real-time later                  |

So in one sentence: **a Node/Express API that handles auth, products, courses, bundles, and (optionally) chats, plus file uploads and professional hosting.**

---

## 2. High-Level Architecture (How It All Fits)

```
[ Browser / React/Next frontend ]
         │
         │ HTTPS
         ▼
[ Your Node.js + Express API ]
         │
         ├──► [ Database ]        (users, products, courses, bundles, etc.)
         ├──► [ File storage ]    (product/course images)
         └──► [ Auth mechanism ]  (tokens or sessions)
```

- **Frontend**: Your Figma UI, built in React/Next (or similar). It only talks to your API over HTTPS.
- **Backend**: One Node.js process (or several if you scale) running Express. It:
  - Validates and parses requests
  - Checks auth (is this user logged in? admin?)
  - Reads/writes the database
  - Uploads files to storage and saves URLs in the DB
  - Sends JSON (or other) responses back
- **Database**: Single source of truth for users, products, courses, bundles, categories.
- **File storage**: Where images live (e.g. S3). DB stores only URLs.

“Making it work” means: frontend calls your API; API uses DB and file storage; auth protects admin-only routes.

---

## 3. Backend Structure (Conceptual)

A professional Node/Express app is usually split like this (you’d have folders and files for each):

- **Routes** – Map URLs to handlers (e.g. `POST /api/products` → product controller).
- **Controllers** – Handle the request: read body, call services, return status + JSON.
- **Services** – Business logic (create product, create bundle, etc.) and calls to DB.
- **Models / Repositories** – Shape of data and how you read/write it (e.g. Product, User, Course, Bundle).
- **Middleware** – Reusable steps: parse JSON, verify JWT, check admin role, validate input.
- **Config** – Environment variables (DB URL, JWT secret, storage keys, port).

So: **Request → Route → Middleware (auth, validation) → Controller → Service → Database → Response.**

---

## 4. Data You Need (Logical “Tables” / Collections)

From the screens, these are the main entities:

- **User** – For login and “Bakel Bakel Admin”: email/username, hashed password, role (e.g. `admin`), maybe name.
- **Product** – Name, short/full description, category, type of package, amount (price in KD), quantity, status, availability, image URLs, date added.
- **Category** – For dropdowns (e.g. “Electronics”, “Sensor”); products reference a category.
- **Course** – Title, summary, outline (list of strings), lessons count, total time, price (KD), image URL, date added.
- **Bundle** – Name, discounted price (KD), list of course references (and maybe quantity per course), date created.
- **Enrollment** (if you show “X enrolled”) – Which user is in which course/bundle (optional for v1).

Relationships: Product → Category; Bundle → many Courses. Auth ties actions to User and Role.

---

## 5. API Design (REST, No Code)

Think in resources and HTTP verbs:

- **Auth**
  - `POST /api/auth/register` – create user (if you allow sign-up).
  - `POST /api/auth/login` – validate email + password, return token (or set session).
  - `POST /api/auth/logout` – invalidate token/session.
  - `GET /api/auth/me` – return current user (and role) for “Bakel Bakel Admin” and permissions.

- **Products**
  - `GET /api/products` – list (with search/filter by name, category).
  - `GET /api/products/:id` – one product (e.g. for edit form).
  - `POST /api/products` – create (body + optional image upload).
  - `PUT` or `PATCH /api/products/:id` – update.
  - `DELETE /api/products/:id` – delete.

- **Categories**
  - `GET /api/categories` – list for dropdowns.
  - Optionally full CRUD if admins manage categories in the UI.

- **Courses**
  - `GET /api/courses`, `GET /api/courses/:id`, `POST /api/courses`, `PUT/PATCH /api/courses/:id`, `DELETE /api/courses/:id`.

- **Bundles**
  - `GET /api/bundles`, `GET /api/bundles/:id`, `POST /api/bundles` (with course IDs + discounted price), `PUT/PATCH`, `DELETE`.

- **Dashboard**
  - `GET /api/dashboard/stats` – e.g. total products, recently added, counts per section.

All of these (except login/register and maybe public product list) should be **protected**: only accepted if the request includes a valid token/session and, for admin actions, if the user has the admin role.

---

## 6. Authentication – How to Make “Login into the Dashboard” Work

**Goal:** Only logged-in users (and for admin actions, only admins) can use the dashboard APIs.

**Flow:**

1. User submits email + password on the login screen (from your “Input sign up frame” / login UI).
2. Backend checks credentials (compare password with stored hash).
3. If valid, backend creates a **session** or a **token** and sends it back.
4. Frontend stores the token (e.g. in memory or httpOnly cookie) and sends it on every request (e.g. `Authorization: Bearer <token>` or cookie).
5. Backend **middleware** on protected routes: reads token/session → verifies it → loads user and role → allows or denies.

**Two common approaches:**

- **JWT (JSON Web Token)**
  - Stateless: you don’t store sessions in DB; the token itself carries user id and role.
  - Backend signs it with a secret; on each request you verify the signature and read user/role.
  - Good for APIs consumed by a separate frontend; you must handle token expiry and refresh (and optionally a blocklist for logout).

- **Session (cookie-based)**
  - Backend stores session in DB or Redis; browser sends session cookie automatically.
  - Server looks up session and gets user/role.
  - Simpler logout (delete session); slightly more work for scaling (session store).

**For “auth to login into the dashboard”:**  
Either approach works. Use **one** of them consistently: every route that should be “dashboard only” goes through auth middleware; admin-only routes add a second check (e.g. `user.role === 'admin'`).  
“Sign Out” = frontend discards token or calls logout endpoint that invalidates the session/token.

**Security basics:**  
Hash passwords (e.g. bcrypt); use HTTPS only; keep JWT secret or session secret in env vars; set short expiry for tokens if using JWT.

---

## 7. Authorization (Who Can Do What)

- **Public** – Maybe: list products, list courses (for a future storefront).
- **Authenticated** – Maybe: get own profile, change password.
- **Admin only** – All dashboard actions: create/edit/delete products, courses, bundles, view dashboard stats.

So: after “is the user logged in?” you add “is the user an admin?” for product/course/bundle/dashboard routes. One middleware can do both: verify auth, then check role.

---

## 8. File Uploads (Product & Course Images)

- Frontend sends images (e.g. multipart form or base64); backend receives them.
- Backend should **not** store large binaries in the database; instead:
  - Upload to **object storage** (e.g. AWS S3, Cloudinary, GCS).
  - Save only the **URL** in the Product or Course document/row.
- In Node you’d use something like `multer` to handle uploads, then a client (e.g. AWS SDK) to put the file in S3 and get the URL.  
  So: **upload → storage → URL → save URL in DB.**

---

## 9. Database Choice (Conceptual)

- **MongoDB (NoSQL)** – Documents (JSON-like). Fits products, courses, bundles with nested or array fields (e.g. bundle’s list of course IDs). Good fit for Node/Express; use Mongoose for schemas and validation.
- **PostgreSQL (SQL)** – Tables and relations; strong consistency, good for reporting and strict relations. Use an ORM (e.g. Prisma, TypeORM) with Node.

Both work. Pick one and stick to it; design your “tables” or “collections” from the entities in section 4.

---

## 10. Hosting – Professional Way to Run This

**Layers to host:**

1. **API (Node/Express)**
2. **Database**
3. **File storage**
4. **Optional: CI/CD and monitoring**

**Options:**

- **PaaS (easiest)**
  - **Render**, **Railway**, **Fly.io**: connect repo, set env vars (DB URL, JWT secret, etc.), deploy. They run the Node process and often offer a managed DB.
  - **Heroku**: same idea; add-ons for Postgres, etc.  
    Good for getting to production quickly and “making it work.”

- **VPS (more control)**
  - **DigitalOcean Droplet**, **Linode**, **AWS EC2**: you install Node, run the app (e.g. with PM2), put Nginx in front, use SSL (e.g. Let’s Encrypt).  
    You manage OS and updates; full control.

- **Containers (scalable)**
  - **Docker**: package the Node app in an image; run the same image anywhere.
  - **Kubernetes (EKS, GKE, AKS)** or **managed containers (App Engine, Cloud Run)**: for scaling and multi-service setups.  
    More “professional” at scale; more setup.

- **Database**
  - **MongoDB Atlas** (for MongoDB) or **managed Postgres** (Render, Railway, AWS RDS, Supabase, Neon): backups, scaling, no server admin.  
    Don’t run the DB on the same small VPS as the API in production if you care about reliability.

- **File storage**
  - **AWS S3**, **Cloudinary**, **GCS**: create a bucket, use keys in env, upload from backend.  
    Professional and scalable.

- **CI/CD**
  - **GitHub Actions** or **GitLab CI**: on push to `main`, run tests, build, deploy to your PaaS or VPS.  
    Keeps deployments consistent and repeatable.

**Minimal “professional” setup:**  
Node API on Render/Railway + managed DB (same provider or MongoDB Atlas/Supabase) + S3/Cloudinary for images + env vars for secrets + HTTPS (usually provided by the platform). Add CI/CD when you’re ready.

---

## 11. How to Make It Work End-to-End (No Code)

1. **Design** – You have this (Figma).
2. **Backend** – Implement the one Node/Express app: routes, auth, CRUD for products/courses/bundles, file upload → storage, DB models.
3. **Frontend** – Build the dashboard against your API (login → store token → call APIs with token).
4. **Env** – DB URL, JWT (or session) secret, storage keys, API port.
5. **Deploy** – Backend to PaaS or VPS; DB to managed service; storage to S3/Cloudinary.
6. **Frontend** – Point API base URL to your deployed backend (e.g. `https://api.volts.example.com`).
7. **Auth in production** – Login sends credentials to your API; API returns token; dashboard sends token on each request; backend middleware enforces auth and admin role so only logged-in admins can use the dashboard.

That’s the full path from “Figma + backend idea” to “working, hosted dashboard with auth.” No implementation in this doc – only the plan and concepts so you can implement or hand off to someone else with a clear picture.

---

## 12. Database: MongoDB

You're using **MongoDB**. Data lives in **collections** (e.g. `users`, `products`, `courses`, `bundles`, `categories`). In Node you use **Mongoose**: schemas, validation, connect once at startup with a connection string (e.g. MongoDB Atlas). Define one Mongoose model per collection.

---

## 13. Where to Start (Order of Work)

1. **Project setup** – package.json, install Express + Mongoose + env loader; one entry file that starts the server.
2. **MongoDB connection** – Connect on startup (connection string in env). Just "server runs, DB connects."
3. **Folder structure** – `models`, `routes`, `controllers`, `middleware`, `config`.
4. **User model + Auth** – User schema, register/login, JWT, auth middleware. So login and protected routes work first.
5. **Products** – Category (if needed), Product model, product CRUD routes, protected by auth.
6. **Courses** – Course model, course CRUD routes.
7. **Bundles** – Bundle model (with course refs), bundle CRUD routes; then dashboard stats.
