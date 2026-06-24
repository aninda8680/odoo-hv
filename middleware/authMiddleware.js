/**
 * authMiddleware.js
 * Checks that every request to /api/odoo/* carries the correct x-api-key header.
 * The key is set once in the server's .env (API_KEY) and shared with all projects.
 */

function requireApiKey(req, res, next) {
  const provided = req.headers['x-api-key'];
  const expected = process.env.API_KEY;

  if (!expected) {
    // Misconfigured server — no API_KEY in .env
    return res.status(500).json({
      success: false,
      error: 'Server misconfiguration: API_KEY is not set in environment variables.',
    });
  }

  if (!provided) {
    return res.status(401).json({
      success: false,
      error: 'Missing x-api-key header.',
    });
  }

  if (provided !== expected) {
    return res.status(403).json({
      success: false,
      error: 'Invalid API key.',
    });
  }

  next();
}

module.exports = { requireApiKey };
