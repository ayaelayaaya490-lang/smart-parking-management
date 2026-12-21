const express = require('express');
const auditMiddleware = require('../middleware/auditMiddleware');
const router = express.Router();
const {
    getThresholds,
    createThreshold,
    updateThreshold,
    deleteThreshold
} = require('../controllers/thresholdController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
router.get('/', protect, getThresholds);
router.use(protect, auditMiddleware);
router.post('/', protect, adminOnly, createThreshold);
router.patch('/:id', protect, adminOnly, updateThreshold);
router.delete('/:id', protect, adminOnly, deleteThreshold);
module.exports = router;