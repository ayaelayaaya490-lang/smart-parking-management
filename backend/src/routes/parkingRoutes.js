const express = require('express');
const router = express.Router();
const {
    getAllSlots,
    createSlot,
    deleteSlot
} = require('../controllers/parkingController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
router.get('/', protect, getAllSlots);
router.post('/', protect, adminOnly, createSlot);
router.delete('/:id', protect, adminOnly, deleteSlot);
module.exports = router;