const express = require('express');
const router = express.Router();

const {
    getReservations,
    createReservation,
    cancelReservation
} = require('../controllers/reservationController');

const { protect } = require('../middleware/authMiddleware');
const auditMiddleware = require('../middleware/auditMiddleware');

router.use(protect);

router.get('/', getReservations);

router.use(auditMiddleware);

router.post('/', createReservation);
router.patch('/:id/cancel', cancelReservation);

module.exports = router;