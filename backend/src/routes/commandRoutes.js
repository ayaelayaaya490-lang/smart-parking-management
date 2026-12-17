const express = require('express');
const router = express.Router();
const { sendCommand } = require('../controllers/commandController');
const { protect } = require('../middleware/authMiddleware');
router.post('/', protect, sendCommand);
module.exports = router;