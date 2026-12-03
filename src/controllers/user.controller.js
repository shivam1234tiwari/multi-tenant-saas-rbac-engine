const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt=require("jsonwebtoken");

const registerUser = async (req, res) => {
    try {
        const { tenant_id, name, email, password } = req.body;

        // Validate required fields
        if (!tenant_id || !name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // Check tenant exists
        const tenant = await pool.query(
            "SELECT id FROM tenants WHERE id = $1",
            [tenant_id]
        );

        if (tenant.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Insert user
        const result = await pool.query(
            `INSERT INTO users (tenant_id, name, email, password)
             VALUES ($1, $2, $3, $4)
             RETURNING id, tenant_id, name, email, created_at`,
            [tenant_id, name, email.toLowerCase().trim(), hashedPassword]
        );

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Registration Error:", error);

        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find user
        const result = await pool.query(
            `SELECT id, tenant_id, name, email, password
             FROM users
             WHERE email = $1`,
            [email.toLowerCase().trim()]
        );

        if (result.rowCount === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                userId: user.id,
                tenantId: user.tenant_id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user.id,
                tenant_id: user.tenant_id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const getTenantUsers = async (req, res) => {
    try {
        const tenantId = req.tenantId;

        const result = await pool.query(
            `SELECT id, tenant_id, name, email, created_at
             FROM users
             WHERE tenant_id = $1
             ORDER BY created_at DESC`,
            [tenantId]
        );

        return res.status(200).json({
            success: true,
            message: "Tenant users fetched successfully",
            data: result.rows
        });

    } catch (error) {
        console.error("Tenant Users Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


module.exports = { registerUser , loginUser , getTenantUsers };
