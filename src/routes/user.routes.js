const express = require("express");
const router = express.Router();
const {
    registerUser,
    loginUser,
    getTenantUsers
} = require("../controllers/user.controller");

const authenticateToken = require("../middleware/auth.middleware");
const tenantMiddleware = require("../middleware/tenant.middleware");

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
    tenantMiddleware,
    getTenantUsers
);

module.exports = router;