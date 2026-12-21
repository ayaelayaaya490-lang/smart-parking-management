const ParkingSlot = require('../models/ParkingSlot');
const Device = require('../models/device');
const Measurement = require('../models/Measurement');
const getUserScope = async (req) => {
    if (req.user.role === 'ADMIN') {
        return { deviceIds: null, slotFilter: {} };
    }
    const devices = await Device.find({
        authorizedUsers: req.user.id
    }).select('deviceId _id');
    const deviceIds = devices.map(device => device.deviceId);
    const deviceObjectIds = devices.map(device => device._id);
    return {
        deviceIds,
        slotFilter: { device: { $in: deviceObjectIds } }
    };
};
const getOverview = async (req, res) => {
    try {
        const scope = await getUserScope(req);
        const slotStats = await ParkingSlot.aggregate([
            { $match: scope.slotFilter },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);
        const devices = scope.deviceIds === null
            ? await Device.find().select('status')
            : await Device.find({ deviceId: { $in: scope.deviceIds } }).select('status');
        const stats = {
            totalSlots: 0,
            available: 0,
            occupied: 0,
            reserved: 0,
            outOfService: 0,
            onlineDevices: devices.filter(device => device.status === 'ONLINE').length,
            offlineDevices: devices.filter(device => device.status === 'OFFLINE').length
        };
        slotStats.forEach(item => {
            stats.totalSlots += item.count;
            if (item._id === 'AVAILABLE') stats.available = item.count;
            if (item._id === 'OCCUPIED') stats.occupied = item.count;
            if (item._id === 'RESERVED') stats.reserved = item.count;
            if (item._id === 'OUT_OF_SERVICE') stats.outOfService = item.count;
        });
        stats.occupancyRate = stats.totalSlots > 0
            ? Number(((stats.occupied / stats.totalSlots) * 100).toFixed(2))
            : 0;
        return res.status(200).json({
            message: 'Statistiques récupérées avec succès.',
            statistics: stats
        });
    } catch (error) {
        console.error('Statistics overview error:', error.message);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};
const getPeakHours = async (req, res) => {
    try {
        const scope = await getUserScope(req);
        const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
        const startDate = req.query.startDate
            ? new Date(req.query.startDate)
            : new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || startDate > endDate) {
            return res.status(400).json({
                message: 'La période sélectionnée est invalide.'
            });
        }
        const match = {
            timestamp: { $gte: startDate, $lte: endDate }
        };
        if (scope.deviceIds !== null) {
            match.deviceId = { $in: scope.deviceIds };
        }
        const peakHours = await Measurement.aggregate([
            { $match: match },
            { $sort: { timestamp: 1 } },
            {
                $group: {
                    _id: {
                        hour: {
                            $dateToString: {
                                format: '%Y-%m-%d %H:00',
                                date: '$timestamp',
                                timezone: 'Africa/Casablanca'
                            }
                        },
                        slotNumber: '$slotNumber'
                    },
                    occupied: { $last: '$occupied' }
                }
            },
            {
                $group: {
                    _id: '$_id.hour',
                    occupiedSlots: {
                        $sum: { $cond: ['$occupied', 1, 0] }
                    },
                    observedSlots: { $sum: 1 }
                }
            },
            { $sort: { occupiedSlots: -1, _id: 1 } },
            { $limit: 100 }
        ]);
        return res.status(200).json({
            message: 'Heures de forte occupation récupérées avec succès.',
            period: { startDate, endDate },
            count: peakHours.length,
            peakHours
        });
    } catch (error) {
        console.error('Peak hours error:', error.message);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};
module.exports = {
    getOverview,
    getPeakHours
};