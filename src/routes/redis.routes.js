const express = require("express");
const router = express.Router();

const redisClient = require("../config/redis");

router.get("/set", async (req, res) => {
    try {
        await redisClient.set("test_message", "Redis is working!");

        res.status(200).json({
            success: true,
            message: "Data stored in Redis"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

router.get("/get", async (req, res) => {
    try {
        const data = await redisClient.get("test_message");

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;