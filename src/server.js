
const express = require("express");
require("dotenv").config();

const pool = require("./config/db");
const tenantRoutes = require("./routes/tenant.routes");
const userRoutes = require("./routes/user.routes");
const organizationRoutes = require("./routes/organization.routes");


const app = express();

app.use(express.json());
// Routes End Point
app.use("/api/tenants", tenantRoutes);
app.use("/api/users", userRoutes);
app.use("/api/organization", organizationRoutes);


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

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
