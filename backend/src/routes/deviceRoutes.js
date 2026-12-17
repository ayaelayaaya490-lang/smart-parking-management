const express = require('express');
const router = express.Router();
const {
    getDevices,
    createDevice,
    deleteDevice,
    assignUserToDevice
} = require('../controllers/deviceController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
router.get('/', protect, getDevices);
router.post('/', protect, adminOnly, createDevice);
router.delete('/:id', protect, adminOnly, deleteDevice);
router.patch('/:id/assign-user', protect, adminOnly, assignUserToDevice);
module.exports = router;