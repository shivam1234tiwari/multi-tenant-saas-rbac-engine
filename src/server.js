const express = require("express");
require("dotenv").config();


const pool = require("./config/db");
const tenantRoutes = require("./routes/tenant.routes");
const userRoutes = require("./routes/user.routes");
const organizationRoutes = require("./routes/organization.routes");
const redisClient = require("./config/redis");
const redisRoutes = require("./routes/redis.routes");
const idempotencyRoutes = require("./routes/idempotency.routes");
const paymentRoutes = require("./routes/payment.routes");
const apiLimiter = require("./middleware/rateLimit.middleware");
const helmet = require("helmet");
const validateEnv = require("./config/validateEnv");
validateEnv();

const app = express();

app.use(express.json());
app.use(
    "/api/payments/webhook",
    express.raw({ type: "application/json" })
);
app.use(express.static("public"));
app.use("/api", apiLimiter);
app.use(helmet());
// Routes End Point
app.use("/api/tenants", tenantRoutes);
app.use("/api/users", userRoutes);
app.use("/api/organization", organizationRoutes);
app.use("/api/redis", redisRoutes);
app.use("/api/idempotency", idempotencyRoutes);
app.use("/api/payments", paymentRoutes);


app.get("/health", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            success: true,
            message: "Server and Database connected",
            databaseTime: result.rows[0].now
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await redisClient.connect();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();