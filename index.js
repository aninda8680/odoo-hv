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

// ── Fallback ──────────────────────────────────────────────────────────────────
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🟢 Odoo Microservice  →  http://localhost:${PORT}`);
  console.log(`   Docs page          →  GET  /`);
  console.log(`   Connection test    →  GET  /ping`);
  console.log(`   Health             →  GET  /health`);
  console.log(`   List users         →  GET  /api/odoo/users?limit=10&offset=0`);
  console.log(`   Get user           →  GET  /api/odoo/users/:id`);
  console.log(`   Create user        →  POST /api/odoo/users`);
  console.log(`   Update user        →  PUT  /api/odoo/users/:id`);
  console.log(`   Delete user        →  DELETE /api/odoo/users/:id\n`);
});
