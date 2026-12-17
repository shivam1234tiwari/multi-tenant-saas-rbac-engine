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

        // Reserve the key atomically before creating an order
        const reservation = await pool.query(
            `INSERT INTO idempotency_keys
             (tenant_id, idempotency_key, status)
             VALUES ($1, $2, 'PROCESSING')
             ON CONFLICT (tenant_id, idempotency_key)
             DO NOTHING
             RETURNING id`,
            [tenantId, idempotencyKey]
        );

        // New request successfully reserved
        if (reservation.rowCount === 1) {
            req.idempotencyKey = idempotencyKey;
            return next();
        }

        // Key already exists for this tenant
        const existing = await pool.query(
            `SELECT status, response_status, response_body
             FROM idempotency_keys
             WHERE tenant_id = $1 AND idempotency_key = $2`,
            [tenantId, idempotencyKey]
        );

        if (existing.rowCount === 0) {
            return res.status(409).json({
                success: false,
                message: "Request conflict. Please retry."
            });
        }

        const savedResponse = existing.rows[0];

        if (savedResponse.status === "PROCESSING") {
            return res.status(409).json({
                success: false,
                message: "Request is already processing. Please retry later."
            });
        }

        return res
            .status(savedResponse.response_status)
            .json(savedResponse.response_body);

    } catch (error) {
        console.error("Idempotency Middleware Error:", error);

        return res.status(500).json({
            success: false,
            message: "Idempotency check failed"
        });
    }
};

module.exports = idempotencyMiddleware;
