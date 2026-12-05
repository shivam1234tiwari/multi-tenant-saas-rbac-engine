const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const {
    registerUser,
    loginUser,
    getTenantUsers
} = require("../controllers/user.controller");

const authenticateToken = require("../middleware/auth.middleware");
const tenantIsolation = require("../middleware/tenant.middleware");
const authorizeRoles = require("../middleware/role.middleware");


router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", authenticateToken, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Protected route accessed successfully",
        user: req.user
    });
});

router.get(
    "/tenant-users",
    authenticateToken,
    tenantIsolation,
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT id, tenant_id, name, email, created_at
                 FROM users
                 WHERE tenant_id = $1`,
                [req.tenantId]
            );

            return res.status(200).json({
                success: true,
                data: result.rows
            });

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch tenant users"
            });
        }
    }
);

router.get(
    "/admin-dashboard",
    authenticateToken,
    tenantIsolation,
    authorizeRoles("ADMIN"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome Admin! You have full access.",
            user: req.user
        });
    }
);


router.get(
    "/manager-dashboard",
    authenticateToken,
    tenantIsolation,
    authorizeRoles("ADMIN", "MANAGER"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome! You have manager access.",
            user: req.user
        });
    }
);



module.exports = router;