require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const odooRoutes = require('./routes/odooRoutes');
const odoo       = require('./services/odooService');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve the frontend docs page
app.use(express.static(path.join(__dirname, 'public')));

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/odoo', odooRoutes);

// Health check (no auth)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// Odoo connection test (no auth — useful for verifying Render config)
app.get('/ping', async (req, res) => {
  try {
    const result = await odoo.testConnection();
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Admin page (serves the HTML) — no auth needed to VIEW the page ────────────
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// POST /admin/key — verifies ADMIN_PASSWORD, returns API_KEY ──────────────────
app.post('/admin/key', (req, res) => {
  const { password } = req.body;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

  if (!ADMIN_PASSWORD) {
    return res.status(500).json({ success: false, error: 'ADMIN_PASSWORD is not set on the server.' });
  }
  if (!password) {
    return res.status(400).json({ success: false, error: 'password is required.' });
  }
  if (password !== ADMIN_PASSWORD) {
    return res.status(403).json({ success: false, error: 'Wrong password.' });
  }

  return res.json({
    success: true,
    apiKey: process.env.API_KEY,
    serviceUrl: `${req.protocol}://${req.get('host')}`,
  });
});

// ── Fallback ──────────────────────────────────────────────────────────────────
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🟢 Odoo Microservice  →  http://localhost:${PORT}`);
  console.log(`   Docs page          →  GET  /`);
  console.log(`   Admin (get key)    →  GET  /admin`);
  console.log(`   Connection test    →  GET  /ping`);
  console.log(`   Health             →  GET  /health`);
  console.log(`   List users         →  GET  /api/odoo/users?limit=10&offset=0`);
  console.log(`   Get user           →  GET  /api/odoo/users/:id`);
  console.log(`   Create user        →  POST /api/odoo/users`);
  console.log(`   Update user        →  PUT  /api/odoo/users/:id`);
  console.log(`   Delete user        →  DELETE /api/odoo/users/:id\n`);
});
