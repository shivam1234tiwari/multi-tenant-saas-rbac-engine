
const pool = require("../config/db");
const redisClient = require("../config/redis");

// GET ALL ORGANIZATION USERS
const getOrganizationUsers = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const cacheKey = `organization:${tenantId}:users`;

    // Check Redis Cache
    const cachedUsers = await redisClient.get(cacheKey);

    if (cachedUsers) {
      const users = JSON.parse(cachedUsers);

      return res.status(200).json({
        success: true,
        source: "Redis Cache",
        totalUsers: users.length,
        users
      });
    }

    // Cache Miss: Fetch from PostgreSQL
    const result = await pool.query(
      `SELECT id, name, email, role, status, created_at
       FROM users
       WHERE tenant_id = $1
       ORDER BY created_at DESC`,
      [tenantId]
    );

    // Store data in Redis for 60 seconds
    await redisClient.setEx(
      cacheKey,
      60,
      JSON.stringify(result.rows)
    );

    return res.status(200).json({
      success: true,
      source: "PostgreSQL",
      totalUsers: result.rows.length,
      users: result.rows
    });

  } catch (error) {
    console.error("Get Organization Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organization users"
    });
  }
};


// UPDATE USER ROLE
const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const tenantId = req.tenantId;

    const allowedRoles = ["ADMIN", "MANAGER", "EMPLOYEE"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role"
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET role = $1
       WHERE id = $2 AND tenant_id = $3
       RETURNING id, name, email, role, status`,
      [role, userId, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found in your organization"
      });
    }

    // Invalidate Redis Cache after successful update
    const cacheKey = `organization:${tenantId}:users`;
    await redisClient.del(cacheKey);

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      user: result.rows[0]
    });

  } catch (error) {
    console.error("Update User Role Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user role"
    });
  }
};


module.exports = {
  getOrganizationUsers,
  updateUserRole
};
