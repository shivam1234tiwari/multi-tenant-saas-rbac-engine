const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/auth.middleware");
const {
    registerUser,
    loginUser
} = require("../controllers/user.controller");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", authenticateToken, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Protected route accessed successfully",
        user: req.user
    });
});

module.exports = router;