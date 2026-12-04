
const tenantIsolation = (req, res, next) => {
    try {
        // Get tenantId from verified JWT
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            return res.status(403).json({
                success: false,
                message: "Tenant access denied"
            });
        }

        // Store verified tenant ID
        req.tenantId = tenantId;

        next();

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Tenant isolation error"
        });
    }
};

module.exports = tenantIsolation;
