const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Body parser
app.use(express.json());

// Health Check API
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "SaaS RBAC Engine API is running",
        environment: process.env.NODE_ENV || "development"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});