const express = require('express');
const auditMiddleware = require('../middleware/auditMiddleware');
const router = express.Router();
const {
    getAllSlots,
    createSlot,
    updateSlot,
    deleteSlot
} = require('../controllers/parkingController');
const {
    protect,
    adminOnly
} = require('../middleware/authMiddleware');
router.get('/', protect, getAllSlots);
router.use(protect, auditMiddleware);
router.post('/', protect, adminOnly, createSlot);
router.patch('/:id', protect, adminOnly, updateSlot);
router.delete('/:id', protect, adminOnly, deleteSlot);

module.exports = router;