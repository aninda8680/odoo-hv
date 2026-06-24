require('dotenv').config();
const express      = require('express');
const cors         = require('cors');
const path         = require('path');
const cookieParser = require('cookie-parser');

const connectDB    = require('./db/connect');
const odooRoutes   = require('./routes/odooRoutes');
const authRoutes   = require('./routes/authRoutes');
const keyRoutes    = require('./routes/keyRoutes');
const adminRoutes  = require('./routes/adminRoutes');
const odoo         = require('./services/odooService');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ── API Routes ────────────────────────────────────────────────
app.use('/api/auth',  authRoutes);
app.use('/api/keys',  keyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/odoo',  odooRoutes);   // protected by x-api-key (MongoDB)

// ── Utility endpoints ─────────────────────────────────────────
app.get('/health', (req, res) =>
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() })
);

app.get('/ping', async (req, res) => {
  try {
    res.json({ success: true, ...(await odoo.testConnection()) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── HTML Pages (Clean URLs) ───────────────────────────────────
app.get('/login',    (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));
app.get('/user',     (req, res) => res.sendFile(path.join(__dirname, 'public', 'user.html')));
app.get('/admin',    (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));

// ── Fallback — serve API docs ─────────────────────────────────
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n🟢 Odoo Microservice  →  http://localhost:${PORT}`);
      console.log(`   Docs / login       →  /`);
      console.log(`   User dashboard     →  /user`);
      console.log(`   Admin dashboard    →  /admin`);
      console.log(`   Health             →  /health\n`);
    });
  })
  .catch(err => {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
