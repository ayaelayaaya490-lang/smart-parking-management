const express = require('express');
const auditMiddleware = require('../middleware/auditMiddleware');
const router = express.Router();
const {
    getDevices,
    createDevice,
    updateDevice,
    deleteDevice,
    assignUserToDevice,
    removeUserFromDevice
} = require('../controllers/deviceController');
const {
    protect,
    adminOnly
} = require('../middleware/authMiddleware');
router.get('/', protect, getDevices);
router.use(protect, auditMiddleware);
router.post('/', protect, adminOnly, createDevice);
router.patch('/:id', protect, adminOnly, updateDevice);
router.delete('/:id', protect, adminOnly, deleteDevice);
router.patch(
    '/:id/assign-user',
    protect,
    adminOnly,
    assignUserToDevice
);
router.delete(
    '/:id/users/:userId',
    protect,
    adminOnly,
    removeUserFromDevice
);
module.exports = router;