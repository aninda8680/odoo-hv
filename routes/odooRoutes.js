const express = require('express');
const router  = express.Router();
const { requireApiKey } = require('../middleware/authMiddleware');
const { getUsers, getUserById, createUser, updateUser, deleteUser } = require('../controllers/odooController');

// All routes are protected — caller must send x-api-key header
router.use(requireApiKey);

router.get('/users',        getUsers);
router.get('/users/:id',    getUserById);
router.post('/users',       createUser);
router.put('/users/:id',    updateUser);
router.delete('/users/:id', deleteUser);

module.exports = router;
