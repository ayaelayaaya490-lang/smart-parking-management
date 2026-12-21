const AuditLog = require('../models/AuditLog');
const getAuditLogs = async (req, res) => {
    try {
        const { action, startDate, endDate } = req.query;
        const filter = {};
        if (action) filter.action = action;
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) filter.createdAt.$gte = new Date(startDate);
            if (endDate) filter.createdAt.$lte = new Date(endDate);
        }
        const logs = await AuditLog.find(filter)
            .populate('userId', 'name email role')
            .sort({ createdAt: -1 })
            .limit(200);
        return res.status(200).json({
            count: logs.length,
            logs
        });
    } catch (error) {
        console.error('Erreur récupération audit logs:', error.message);
        return res.status(500).json({
            message: 'Erreur interne du serveur.'
        });
    }
};
module.exports = { getAuditLogs };