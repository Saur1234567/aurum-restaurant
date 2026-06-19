const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/reservationController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post('/', optionalAuth,
  [
    body('name').trim().notEmpty().withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('phone').notEmpty().withMessage('Phone required'),
    body('date').isDate().withMessage('Valid date required'),
    body('time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time required (HH:MM)'),
    body('guests').isInt({ min: 1, max: 20 }).withMessage('Guests must be 1-20'),
  ],
  validate,
  ctrl.create
);

router.get('/mine', authenticate, ctrl.getMine);
router.get('/', authenticate, authorize('admin', 'super_admin'), ctrl.getAll);
router.get('/:id', authenticate, ctrl.getOne);
router.patch('/:id/cancel', authenticate, ctrl.cancel);
router.patch('/:id/status', authenticate, authorize('admin', 'super_admin'), ctrl.updateStatus);

module.exports = router;
