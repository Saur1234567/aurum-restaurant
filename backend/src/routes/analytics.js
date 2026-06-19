const express = require('express');
const r = express.Router();
const ctrl = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware/auth');

r.get('/dashboard', authenticate, authorize('admin', 'super_admin'), ctrl.getDashboard);
r.get('/revenue', authenticate, authorize('admin', 'super_admin'), ctrl.getRevenue);

module.exports = r;
