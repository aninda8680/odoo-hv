/**
 * odooController.js
 * Handles all CRUD operations on Odoo res.partner.
 * No config param needed — service reads from env directly.
 */

const odoo = require('../services/odooService');

// GET /api/odoo/users?limit=10&offset=0
const getUsers = async (req, res) => {
  try {
    const limit  = Math.min(parseInt(req.query.limit)  || 10, 100);
    const offset = parseInt(req.query.offset) || 0;

    const [users, total] = await Promise.all([
      odoo.fetchUsers({ limit, offset }),
      odoo.countUsers(),
    ]);

    res.json({ success: true, meta: { total, limit, offset }, data: users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET /api/odoo/users/:id
const getUserById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, error: 'ID must be a number.' });

    const user = await odoo.fetchUserById(id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// POST /api/odoo/users
const createUser = async (req, res) => {
  try {
    const body = req.body;
    if (!body?.name) return res.status(400).json({ success: false, error: 'name is required.' });

    const newId  = await odoo.createUser(body);
    const created = await odoo.fetchUserById(newId);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// PUT /api/odoo/users/:id
const updateUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, error: 'ID must be a number.' });

    const body = req.body;
    if (!body || Object.keys(body).length === 0) {
      return res.status(400).json({ success: false, error: 'Request body must not be empty.' });
    }

    const ok = await odoo.updateUser(id, body);
    if (!ok) return res.status(404).json({ success: false, error: 'User not found or nothing changed.' });

    const updated = await odoo.fetchUserById(id);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// DELETE /api/odoo/users/:id
const deleteUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, error: 'ID must be a number.' });

    const ok = await odoo.deleteUser(id);
    if (!ok) return res.status(404).json({ success: false, error: 'User not found.' });

    res.json({ success: true, message: `User ${id} deleted.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser };
