const pool = require("../config/db");

const idempotencyMiddleware = async (req, res, next) => {
  try {
    const idempotencyKey = req.headers["idempotency-key"];
    const tenantId = req.tenantId;

    if (!idempotencyKey) {
      return res.status(400).json({
        success: false,
        message: "Idempotency-Key header is required"
      });
    }

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: "Tenant ID is required"
      });
    }

    const result = await pool.query(
      `SELECT response_status, response_body
       FROM idempotency_keys
       WHERE tenant_id = $1 AND idempotency_key = $2`,
      [tenantId, idempotencyKey]
    );

    if (result.rows.length > 0) {
      const cachedResponse = result.rows[0];

      return res
        .status(cachedResponse.response_status)
        .json(cachedResponse.response_body);
    }

    req.idempotencyKey = idempotencyKey;

    next();

  } catch (error) {
    console.error("Idempotency Middleware Error:", error);

    return res.status(500).json({
      success: false,
      message: "Idempotency check failed"
    });
  }
};

module.exports = idempotencyMiddleware;
