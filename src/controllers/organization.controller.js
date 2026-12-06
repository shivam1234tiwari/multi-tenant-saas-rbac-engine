const pool = require("../config/db");

const getOrganizationUsers = async (req, res) => {
  try {
    const tenantId = req.tenantId;

    const result = await pool.query(
      `SELECT id, name, email, role, status, created_at
             FROM users
             WHERE tenant_id = $1
             ORDER BY created_at DESC`,
      [tenantId],
    );

    return res.status(200).json({
      success: true,
      totalUsers: result.rows.length,
      users: result.rows,
    });
  } catch (error) {
    console.error("Organization users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organization users",
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const tenantId = req.tenantId;

    const allowedRoles = ["ADMIN", "MANAGER", "EMPLOYEE"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    console.log("User ID:", userId);
    console.log("Tenant ID:", tenantId);

    const check = await pool.query(
      `SELECT id, name, email, role, tenant_id
     FROM users
     WHERE id = $1`,
      [userId],
    );

    console.log("Found User:", check.rows);

    const result = await pool.query(
      `UPDATE users
             SET role = $1
             WHERE id = $2 AND tenant_id = $3
             RETURNING id, name, email, role, status`,
      [role, userId, tenantId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found in your organization",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to update user role",
    });
  }
};

module.exports = {
  getOrganizationUsers,
  updateUserRole,
};
