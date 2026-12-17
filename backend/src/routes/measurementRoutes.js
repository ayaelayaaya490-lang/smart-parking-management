const express = require('express');
const router = express.Router();
const {
    getMeasurements
} = require('../controllers/measurementController');
const {
    protect
} = require('../middleware/authMiddleware');
router.get('/', protect, getMeasurements);
module.exports = router;