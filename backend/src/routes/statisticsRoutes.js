const express = require('express');
const router = express.Router();
const {
    getOverview,
    getPeakHours
} = require('../controllers/statisticsController');
const { protect } = require('../middleware/authMiddleware');
router.get('/overview', protect, getOverview);
router.get('/peak-hours', protect, getPeakHours);
module.exports = router;