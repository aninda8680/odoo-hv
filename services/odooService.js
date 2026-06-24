/**
 * odooService.js
 * Core Odoo JSON-RPC client.
 * Reads credentials from environment variables — single company, single instance.
 */

const ODOO_BASE_URL = process.env.ODOO_BASE_URL;
const ODOO_API_KEY  = process.env.ODOO_API_KEY;
const ODOO_DB_NAME  = process.env.ODOO_DB_NAME;
const ODOO_USERNAME = process.env.ODOO_USERNAME;

// ── Validate env at startup ───────────────────────────────────────────────────
function checkEnv() {
  const missing = ['ODOO_BASE_URL', 'ODOO_API_KEY', 'ODOO_DB_NAME', 'ODOO_USERNAME']
    .filter(k => !process.env[k]);
  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  }
}
checkEnv();

// ── Authentication ────────────────────────────────────────────────────────────
async function authenticate() {
  const payload = {
    jsonrpc: '2.0',
    method: 'call',
    id: 1,
    params: {
      service: 'common',
      method: 'authenticate',
      args: [ODOO_DB_NAME, ODOO_USERNAME, ODOO_API_KEY, {}],
    },
  };

  const res = await fetch(`${ODOO_BASE_URL}/jsonrpc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(`Odoo server returned HTTP ${res.status}`);

  const data = await res.json();
  if (data.error) throw new Error(data.error.data?.message || JSON.stringify(data.error));

  const uid = data.result;
  if (!uid) throw new Error('Odoo authentication failed — check your credentials in .env');

  return uid;
}

// ── Shared execute_kw helper ──────────────────────────────────────────────────
async function executeKw(model, method, args, kwargs = {}) {
  const uid = await authenticate();

  const payload = {
    jsonrpc: '2.0',
    method: 'call',
    id: 2,
    params: {
      service: 'object',
      method: 'execute_kw',
      args: [ODOO_DB_NAME, uid, ODOO_API_KEY, model, method, args, kwargs],
    },
  };

  const res = await fetch(`${ODOO_BASE_URL}/jsonrpc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(`Odoo server returned HTTP ${res.status}`);

  const data = await res.json();
  if (data.error) {
    const msg = data.error.data?.message || data.error.message || JSON.stringify(data.error);
    throw new Error(`Odoo error (${model}.${method}): ${msg}`);
  }

  return data.result;
}

// ── Fields returned on every read ────────────────────────────────────────────
const DEFAULT_FIELDS = ['id', 'name', 'email', 'phone', 'active', 'is_company', 'create_date', 'write_date'];

// ── CRUD ──────────────────────────────────────────────────────────────────────

/** List partners — paginated. */
async function fetchUsers({ limit = 10, offset = 0, domain = [] } = {}) {
  return executeKw('res.partner', 'search_read', [domain], {
    fields: DEFAULT_FIELDS,
    limit,
    offset,
    order: 'id desc',
  });
}

/** Total count of partners matching a domain. */
async function countUsers(domain = []) {
  return executeKw('res.partner', 'search_count', [domain]);
}

/** Single partner by ID. */
async function fetchUserById(id) {
  const results = await executeKw('res.partner', 'read', [[id]], { fields: DEFAULT_FIELDS });
  return results?.length > 0 ? results[0] : null;
}

/** Create a new partner. Returns the new record's integer ID. */
async function createUser(userData) {
  return executeKw('res.partner', 'create', [userData]);
}

/** Update fields on an existing partner. Returns true on success. */
async function updateUser(id, updateData) {
  return executeKw('res.partner', 'write', [[id], updateData]);
}

/** Delete a partner record. Returns true on success. */
async function deleteUser(id) {
  return executeKw('res.partner', 'unlink', [[id]]);
}

/** Simple connection test — just authenticate and return uid. */
async function testConnection() {
  const uid = await authenticate();
  return { uid, connected: true, odooBaseUrl: ODOO_BASE_URL, odooDbName: ODOO_DB_NAME };
}

module.exports = { fetchUsers, countUsers, fetchUserById, createUser, updateUser, deleteUser, testConnection };
