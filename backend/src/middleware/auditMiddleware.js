const AuditLog = require('../models/AuditLog');
const auditMiddleware = (req, res, next) => {
    res.on('finish', async () => {
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && res.statusCode < 400 && req.user) {
            try {
                const safeBody = { ...req.body };
                delete safeBody.password;
                delete safeBody.token;
                delete safeBody.secret;
                await AuditLog.create({
                    userId: req.user.id,
                    action: `${req.method} ${req.baseUrl}${req.path}`,
                    details: JSON.stringify(safeBody),
                    ipAddress: req.ip
                });
            } catch (error) {
                console.error('Audit log error:', error.message);
            }
        }
    });
    next();
};
module.exports = auditMiddleware;