/**
 * authMiddleware.js — validates x-api-key against MongoDB.
 * Checks: key exists, not revoked, not expired.
 */
const ApiKey = require('../models/ApiKey');

async function requireApiKey(req, res, next) {
  const key = req.headers['x-api-key'];
  if (!key) {
    return res.status(401).json({ success: false, error: 'Missing x-api-key header.' });
  }

  try {
    const record = await ApiKey.findOne({ key });

    if (!record) {
      return res.status(403).json({ success: false, error: 'Invalid API key.' });
    }
    if (record.isRevoked) {
      return res.status(403).json({ success: false, error: 'This API key has been revoked.' });
    }
    if (new Date() > record.expiresAt) {
      return res.status(403).json({ success: false, error: 'This API key has expired. Please generate a new one.' });
    }

    req.apiKeyRecord = record;
    next();
  } catch (err) {
    res.status(500).json({ success: false, error: 'Key validation error: ' + err.message });
  }
}

module.exports = { requireApiKey };
