const express = require('express');
const router = express.Router();
const {
    sendCommand,
    getCommands,
    getCommandById
} = require('../controllers/commandController');
const { protect } = require('../middleware/authMiddleware');
const auditMiddleware = require('../middleware/auditMiddleware');
router.use(protect, auditMiddleware);
router.get('/', getCommands);
router.get('/:id', getCommandById);
router.post('/', sendCommand);
module.exports = router;