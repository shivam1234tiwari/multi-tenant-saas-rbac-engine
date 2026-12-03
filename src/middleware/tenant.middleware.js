
const tenantMiddleware = (req, res, next) => {
    try {
        // Get tenant ID from verified JWT
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            return res.status(403).json({
                success: false,
                message: "Tenant access denied"
            });
        }

        // Attach tenant ID to request
        req.tenantId = tenantId;

        next();

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Tenant middleware error"
        });
    }
};

module.exports = tenantMiddleware;
