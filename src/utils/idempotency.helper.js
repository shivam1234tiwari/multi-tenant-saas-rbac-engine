const pool = require("../config/db");

const saveIdempotencyResponse = async (
  tenantId,
  idempotencyKey,
  statusCode,
  responseBody
) => {
  await pool.query(
    `INSERT INTO idempotency_keys
     (tenant_id, idempotency_key, response_status, response_body)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (tenant_id, idempotency_key)
     DO NOTHING`,
    [
      tenantId,
      idempotencyKey,
      statusCode,
      JSON.stringify(responseBody)
    ]
  );
};

module.exports = saveIdempotencyResponse;
