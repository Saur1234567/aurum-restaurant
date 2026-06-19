const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

router.post('/', optionalAuth, ctrl.create);
router.get('/mine', authenticate, ctrl.getMine);
router.get('/', authenticate, authorize('admin', 'super_admin'), ctrl.getAll);
router.get('/:id', authenticate, ctrl.getOne);
router.patch('/:id/status', authenticate, authorize('admin', 'super_admin'), ctrl.updateStatus);

module.exports = router;
