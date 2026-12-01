
const pool = require("../config/db");

const createTenant = async (req, res) => {
    try {
        const { company_name, slug } = req.body;

        if (!company_name || !slug) {
            return res.status(400).json({
                success: false,
                message: "Company name and slug are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO tenants (company_name, slug)
             VALUES ($1, $2)
             RETURNING id, company_name, slug, created_at`,
            [company_name, slug]
        );

        res.status(201).json({
            success: true,
            message: "Tenant created successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(error.code === "23505" ? 409 : 500).json({
            success: false,
            message: error.code === "23505"
                ? "Company slug already exists"
                : "Internal server error"
        });
    }
};

// All Tenants

const getAllTenants = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, company_name, slug, created_at
             FROM tenants
             ORDER BY created_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: result.rowCount,
            data: result.rows
        });

    } catch (error) {
        console.error("Get Tenants Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch tenants"
        });
    }
};


module.exports = {
    createTenant,
    getAllTenants
};
