const express = require('express');
const router = express.Router();
const { getMeasurements, getMeasurementById } = require('../controllers/measurementController');
const { protect } = require('../middleware/authMiddleware');
router.get('/', protect, getMeasurements);
router.get('/:id', protect, getMeasurementById);
module.exports = router;