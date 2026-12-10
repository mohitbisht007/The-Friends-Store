# The Friends Store

A full-stack e-commerce website for a premium gifting and customised-hamper business.

| Layer | Stack |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, JavaScript, Tailwind CSS 3, Axios, Lucide icons |
| Backend | Node.js, Express 4, Mongoose 9 (MongoDB Atlas), REST API |
| Auth | Email + password (bcrypt) and Google OAuth 2.0, sessions in an **HTTP-only cookie** (JWT) |
| Images | Cloudinary (or local disk when Cloudinary is not configured) |

## What is included (MVP)

**Storefront** – homepage (hero, categories, featured products, why-choose-us, reviews carousel, Instagram gallery, footer), shop with category / price / search / sort filters and "Load more", product pages with SEO metadata and structured data, About and Contact pages, a working cart (saved in the browser) that sends the order to WhatsApp, product reviews (customers submit, admin approves).

**Accounts** – register, sign in, Google sign-in, profile page (edit name, change photo, change or set password), protected routes.

**Admin panel (`/admin`)** – dashboard with stats and charts, product CRUD with multi-image upload, category CRUD with images, review moderation (approve / reject / delete / add testimonial), user list.

> Checkout is intentionally simple for this first version: customers fill their cart and tap **Order on WhatsApp**. Online payments and order management are the natural next phase.

---

## 1. Requirements

* Node.js **20.19 or newer** (`node -v`)
* A free MongoDB Atlas account
* (Optional) Google Cloud account for Google sign-in, Cloudinary account for image hosting

## 2. Project layout

```
the-friends-store/
├─ backend/            Express API
│  ├─ config/          database + cloudinary setup
│  ├─ controllers/     request handlers
│  ├─ middleware/      auth, roles, validation, uploads, errors, rate limits
│  ├─ models/          User, Product, Category, Review
│  ├─ routes/          /api/auth, /products, /categories, /reviews, /users, /admin
│  ├─ utils/           seed.js, createAdmin.js, helpers
│  ├─ seed-assets/     demo product images
│  └─ server.js
└─ frontend/           Next.js site
   ├─ app/             (site)/ public pages · admin/ dashboard
   ├─ components/      layout, home, store, auth, admin, ui
   ├─ context/         Auth, Cart, Toast
   ├─ hooks/  lib/  styles/  public/
   └─ proxy.js         redirects signed-out visitors away from /account and /admin
```

How the two parts talk: the browser only ever calls the **Next.js server** (`/api/*` and `/uploads/*`). `next.config.mjs` forwards those to the Express API. That keeps the login cookie first-party and means no CORS problems.

## 3. Set up MongoDB Atlas

1. Sign up at <https://www.mongodb.com/cloud/atlas> and create a free **M0** cluster.
2. **Database Access → Add New Database User.** Choose a username and a strong password (avoid `@ : / ?` in the password, or URL-encode them). Give it *Read and write to any database*.
3. **Network Access → Add IP Address.** For local development use *Add Current IP Address*. (For hosting, add your server's IP, or `0.0.0.0/0` if it has no fixed IP.)
4. **Database → Connect → Drivers.** Copy the connection string and put your database name after the host:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/the-friends-store?retryWrites=true&w=majority`
5. Paste it as `MONGODB_URI` in `backend/.env` (next section).

## 4. Configure environment files

```bash
cp backend/.env.example  backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit **`backend/.env`**:

| Variable | What to put |
|---|---|
| `MONGODB_URI` | the Atlas connection string from step 3 |
| `JWT_SECRET` | a long random string. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLIENT_URL` | `http://localhost:3000` |
| `GOOGLE_*` | see section 5 (optional) |
| `CLOUDINARY_*` | see section 6 (optional) |

Edit **`frontend/.env.local`** – set your real WhatsApp number (country code, digits only, e.g. `919876543210`), Instagram link, email, phone and address. These are public details shown on the site.

> Never commit `.env` files. `.gitignore` already excludes them, and no secret is ever read by frontend code (the only `NEXT_PUBLIC_*` values are public business details).

## 5. Set up Google sign-in (optional)

The site works without this – the "Continue with Google" button simply shows a friendly message until it is configured.

1. Go to <https://console.cloud.google.com/> and create a project.
2. **APIs & Services → OAuth consent screen:** choose *External*, fill in the app name (The Friends Store) and your email, add scopes `openid`, `email`, `profile`, and add yourself as a *Test user* while the app is in testing.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.**
4. Under **Authorized redirect URIs** add exactly:
   `http://localhost:3000/api/auth/google/callback`
   (the *frontend* address – the request is forwarded to the API). For production also add `https://YOUR-DOMAIN/api/auth/google/callback`.
5. Copy the Client ID and secret into `backend/.env`:
   ```
   GOOGLE_CLIENT_ID=...apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=...
   GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
   ```
6. Restart the backend.

Notes: accounts are matched by Google ID, then by **verified email**, so nobody ends up with two accounts for one address. Name and profile picture are copied from Google on first sign-in.

## 6. Set up image uploads (Cloudinary – optional)

Without Cloudinary, uploaded images are saved in `backend/uploads/` – fine for trying things out, but hosting platforms usually wipe local files, so use Cloudinary for a real site.

1. Create a free account at <https://cloudinary.com>.
2. From the dashboard copy *Cloud name*, *API key* and *API secret* into `backend/.env` (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
3. Restart the backend. The startup log says `Image storage: Cloudinary`.

## 7. Install, seed and run

```bash
# backend
cd backend
npm install
npm run seed            # sample categories, products and reviews (only runs on an empty catalogue)
npm run create-admin    # creates YOUR admin account (see below)
npm run dev             # API on http://localhost:5000

# frontend (second terminal)
cd frontend
npm install
npm run dev             # website on http://localhost:3000
```

Open <http://localhost:3000>. The sample catalogue uses the Christmas hamper photos from your poster plus generated illustrations for the rest – replace them with real photos from **Admin → Products** whenever you like.

`npm run seed:force` wipes categories, products and reviews and seeds again (users are never touched).

### Create the first admin account (securely)

There is deliberately **no public way to become an admin**. Sign-ups can never set their own role. Instead run on your own machine:

```bash
cd backend
npm run create-admin
```

It asks for your email, name and a password (typed hidden, stored only as a bcrypt hash). If the email already has an account (for example you signed up with Google), it offers to promote that account instead. Sign in and open <http://localhost:3000/admin>.

Non-interactive form (hosting shells): `ADMIN_NAME="Owner" ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='Str0ng-Pass1' npm run create-admin`

## 8. Everyday tasks

| Task | Where |
|---|---|
| Add / edit / delete a hamper, upload images, mark featured or out of stock | Admin → Products |
| Manage the homepage category cards and shop filters | Admin → Categories |
| Approve customer reviews, add your own testimonials | Admin → Reviews |
| See who has registered | Admin → Users |
| Change WhatsApp number, phone, email, Instagram | `frontend/.env.local` (restart the frontend) |
| Replace the Instagram gallery photos | `frontend/public/images/community/community-1.jpg … 6.jpg` |
| Replace the hero photo | `frontend/public/images/hero.jpg` |

## 9. API reference

Auth uses the `fs_token` HTTP-only cookie. "Admin" = requires the admin role. Errors are JSON `{ success:false, message, errors? }` with proper status codes (400/401/403/404/409/422/500).

| Method & path | Access | Purpose |
|---|---|---|
| `POST /api/auth/register` | public | sign up (name, email, password, confirmPassword) |
| `POST /api/auth/login` | public | sign in |
| `GET /api/auth/google` · `/google/callback` | public | Google OAuth flow |
| `POST /api/auth/logout` | any | clear session |
| `GET /api/auth/me` | user | current user |
| `PUT /api/auth/me` | user | edit name / upload avatar |
| `PUT /api/auth/password` | user | change or set password |
| `GET /api/products` | public | list: `search, category, minPrice, maxPrice, sort, page, limit, featured` |
| `GET /api/products/:slug` | public | product + related + rating |
| `POST /api/products` · `PUT/DELETE /api/products/:id` | admin | manage products |
| `GET /api/categories` | public | list with product counts |
| `POST /api/categories` · `PUT/DELETE /api/categories/:id` | admin | manage categories |
| `GET /api/reviews` | public (approved) / admin (all) | list |
| `POST /api/reviews` | user | submit (pending) · admin can add a testimonial |
| `PUT/DELETE /api/reviews/:id` | admin | approve / reject / edit / delete |
| `GET /api/users` · `/api/users/:id` | admin | user list / details |
| `GET /api/admin/stats` · `POST /api/admin/upload` | admin | dashboard data · image upload |

## 10. Security notes

* Passwords hashed with bcrypt (cost 12); login timing is equalised so emails cannot be probed.
* Sessions: signed JWT in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` automatically in production). JavaScript cannot read it.
* Roles enforced **on the API** (`protect` + `authorize('admin')`) and again in the UI / route guard.
* Request validation (express-validator + Mongoose), CORS allow-list, Helmet headers, login/register rate limiting, 1 MB JSON limit.
* Uploads: images only, 5 MB each; the file's real type is checked from its bytes (a renamed `.exe` or SVG is rejected).
* Google OAuth uses a random `state` value, verifies the ID token, requires a verified email and only redirects to paths on your own site.
* Secrets live only in `backend/.env`.

## 11. Deploying

* **Backend** (Render, Railway, Fly, a VPS…): set the variables from `.env.example`, `NODE_ENV=production`, `CLIENT_URL=https://your-site`, build `npm install`, start `npm start`. Use Cloudinary for images.
* **Frontend** (Vercel, or `npm run build && npm start` on a VPS): set `BACKEND_URL` to the API's address and the `NEXT_PUBLIC_*` values. Keep API and site reachable through the same domain as the site (the proxy does this) so cookies stay first-party.
* Add your production callback URL to the Google OAuth client and set `GOOGLE_CALLBACK_URL` to match.
* In Atlas, allow your server's IP address.

## 12. Troubleshooting

| Symptom | Fix |
|---|---|
| Backend exits: `Missing required environment variable` | create `backend/.env` from `.env.example` and fill `MONGODB_URI` and `JWT_SECRET` |
| `MongooseServerSelectionError` | wrong password in the URI, or your IP is not in Atlas → Network Access |
| Site shows "The shop is taking a short break" | the backend is not running, or `BACKEND_URL` is wrong |
| Google error `redirect_uri_mismatch` | the URI in Google Cloud must equal `GOOGLE_CALLBACK_URL` exactly |
| "Google sign-in is not set up yet" | fill the three `GOOGLE_*` values and restart the backend |
| Signed in but redirected back to login | open the site through `http://localhost:3000` (not `127.0.0.1`) consistently, and make sure the backend is running |

## 13. Ideas for the next phase

Online payments (Razorpay), orders and order tracking, stock counts, coupon codes, wishlist, email notifications, hamper builder with live pricing, blog.
