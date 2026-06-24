# Odoo Microservice

A lightweight, single-company REST microservice that wraps the Odoo JSON-RPC API.  
Odoo credentials live in the server `.env` (or Render's environment variables). Any internal project calls this service using a shared `API_KEY`.

---

## 📁 Structure

```
odoo-microservice/
├── public/
│   └── index.html              ← Internal API docs page (auto-serves on /)
├── services/
│   └── odooService.js          ← Odoo JSON-RPC client (reads from env)
├── controllers/
│   └── odooController.js       ← CRUD handlers
├── middleware/
│   └── authMiddleware.js       ← x-api-key check
├── routes/
│   └── odooRoutes.js           ← 5 CRUD routes (all protected)
├── index.js                    ← Express app entry
├── .env                        ← Local secrets — never commit
├── .gitignore
└── package.json
```

---

## 🚀 Local Setup

1. **Install**
   ```bash
   npm install
   ```

2. **Configure `.env`**  
   All values are already filled in. Just add your `API_KEY`:
   ```env
   ODOO_BASE_URL=https://harit-vikas-technologies-pvt-ltd.odoo.com
   ODOO_API_KEY=...
   ODOO_DB_NAME=harit-vikas-technologies-pvt-ltd
   ODOO_USERNAME=info@harit-vikas.com

   API_KEY=any_strong_random_string_you_choose
   PORT=3001
   ```
   Generate `API_KEY`: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

3. **Run dev server**
   ```bash
   npm run dev
   ```
   - Docs page → `http://localhost:3001/`
   - Odoo ping → `http://localhost:3001/ping`

---

## ☁️ Deploy to Render (~5 minutes)

1. Push this folder to GitHub.
2. Render → **New Web Service** → connect the repo.
3. Settings:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Node version:** 20+
4. Add **Environment Variables** in the Render dashboard:
   | Key | Value |
   |-----|-------|
   | `ODOO_BASE_URL` | `https://harit-vikas-technologies-pvt-ltd.odoo.com` |
   | `ODOO_API_KEY` | your Odoo API key |
   | `ODOO_DB_NAME` | `harit-vikas-technologies-pvt-ltd` |
   | `ODOO_USERNAME` | `info@harit-vikas.com` |
   | `API_KEY` | your chosen strong key (same one you'll store in other projects' `.env`) |
5. Deploy → done.

---

## 📡 API Reference

### Base URL
- Local: `http://localhost:3001`
- Render: `https://your-service.onrender.com`

### Auth
Every CRUD request must include:
```
x-api-key: YOUR_API_KEY
```
> The value is the `API_KEY` from the server's `.env`. Store it in other projects as `ODOO_MS_KEY` (or any name you prefer) and **only call this service from server-side code**.

---

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/odoo/users?limit=10&offset=0` | List partners (paginated, returns total count) |
| `GET` | `/api/odoo/users/:id` | Get one partner |
| `POST` | `/api/odoo/users` | Create a partner |
| `PUT` | `/api/odoo/users/:id` | Update a partner (returns updated record) |
| `DELETE` | `/api/odoo/users/:id` | Delete a partner |
| `GET` | `/ping` | Test Odoo connectivity (no auth) |
| `GET` | `/health` | Server health check (no auth) |

---

## 🔑 Using the API Key in Other Projects

```env
# In another project's .env / .env.local
ODOO_MS_KEY=your_api_key
ODOO_MS_URL=https://your-service.onrender.com
```

```ts
// Next.js API route — server-side only
const res = await fetch(`${process.env.ODOO_MS_URL}/api/odoo/users`, {
  headers: { 'x-api-key': process.env.ODOO_MS_KEY },
  cache: 'no-store',
});
const { data, meta } = await res.json();
```
