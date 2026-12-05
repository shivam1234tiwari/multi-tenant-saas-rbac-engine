
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        try {
            // Check user role from verified JWT
            const userRole = req.user?.role;

            if (!userRole) {
                return res.status(403).json({
                    success: false,
                    message: "User role not found"
                });
            }

            // Check permission
            if (!allowedRoles.includes(userRole)) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied: Insufficient permissions"
                });
            }

            next();

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Authorization error"
            });
        }
    };
};

module.exports = authorizeRoles;
