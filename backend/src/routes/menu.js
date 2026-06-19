const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', menuController.getAll);
router.get('/featured', menuController.getFeatured);
router.get('/chef-specials', menuController.getChefSpecials);
router.get('/:slug', menuController.getOne);

// Admin only
router.post('/', authenticate, authorize('admin', 'super_admin'), upload.single('image'), menuController.create);
router.put('/:id', authenticate, authorize('admin', 'super_admin'), upload.single('image'), menuController.update);
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), menuController.remove);

module.exports = router;
