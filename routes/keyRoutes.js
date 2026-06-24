const express = require('express');
const router  = express.Router();
const { generate, list, revoke } = require('../controllers/keyController');
const { requireAuth }  = require('../middleware/jwtMiddleware');
const { requireRole }  = require('../middleware/roleMiddleware');

// Both user + admin can generate/view/revoke their own keys
router.use(requireAuth, requireRole('user', 'admin'));

router.post('/',         generate);
router.get('/',          list);
router.delete('/:id',    revoke);

module.exports = router;
