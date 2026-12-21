const express = require('express');
const auditMiddleware = require('../middleware/auditMiddleware');
const router = express.Router();
const {
    getAlerts,
    markAlertAsRead,
    deleteAlert
} = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');
router.get('/', protect, getAlerts);
router.patch('/:id/read', protect, markAlertAsRead);
router.use(protect, auditMiddleware);
router.delete('/:id', protect, deleteAlert);
module.exports = router;