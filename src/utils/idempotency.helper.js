const pool = require("../config/db");

const saveIdempotencyResponse = async (
    tenantId,
    idempotencyKey,
    statusCode,
    responseBody
) => {
    const result = await pool.query(
        `UPDATE idempotency_keys
         SET response_status = $1,
             response_body = $2,
             status = 'COMPLETED'
         WHERE tenant_id = $3
         AND idempotency_key = $4
         AND status = 'PROCESSING'
         RETURNING id`,
        [
            statusCode,
            JSON.stringify(responseBody),
            tenantId,
            idempotencyKey
        ]
    );

    if (result.rowCount === 0) {
        throw new Error("Idempotency record not found or already completed");
    }
};

module.exports = saveIdempotencyResponse;
