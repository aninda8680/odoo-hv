const express = require('express');
const router  = express.Router();
const { getUsers, getKeys, revokeKey, deleteUser, getStats } = require('../controllers/adminController');
const { requireAuth } = require('../middleware/jwtMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.use(requireAuth, requireRole('admin'));

router.get('/stats',           getStats);
router.get('/users',           getUsers);
router.delete('/users/:id',    deleteUser);
router.get('/keys',            getKeys);
router.delete('/keys/:id',     revokeKey);

module.exports = router;
