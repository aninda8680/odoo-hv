const ApiKey = require('../models/ApiKey');
const crypto = require('crypto');

const MASK = key => key.slice(0, 12) + '••••••••••••' + key.slice(-4);

function makeExpiry() {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d;
}

// POST /api/keys/generate
const generate = async (req, res) => {
  try {
    const { label } = req.body;
    const key = 'omk_' + crypto.randomBytes(32).toString('hex');
    const record = await ApiKey.create({
      key,
      label: label?.trim() || '',
      userId: req.user.id,
      expiresAt: makeExpiry(),
    });
    // Full key returned only on creation — never again
    res.status(201).json({
      success: true,
      data: {
        id: record._id,
        key,               // <-- full key, shown once
        label: record.label,
        expiresAt: record.expiresAt,
        createdAt: record.createdAt,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET /api/keys
const list = async (req, res) => {
  try {
    const keys = await ApiKey.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const now  = new Date();
    res.json({
      success: true,
      data: keys.map(k => ({
        id:        k._id,
        key:       MASK(k.key),
        label:     k.label,
        expiresAt: k.expiresAt,
        isRevoked: k.isRevoked,
        status:    k.isRevoked ? 'revoked' : now > k.expiresAt ? 'expired' : 'active',
        createdAt: k.createdAt,
      })),
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// DELETE /api/keys/:id
const revoke = async (req, res) => {
  try {
    const k = await ApiKey.findOne({ _id: req.params.id, userId: req.user.id });
    if (!k) return res.status(404).json({ success: false, error: 'Key not found.' });
    if (k.isRevoked) return res.status(400).json({ success: false, error: 'Key already revoked.' });
    k.isRevoked = true;
    await k.save();
    res.json({ success: true, message: 'Key revoked.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { generate, list, revoke };
