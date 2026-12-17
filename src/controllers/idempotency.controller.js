
const saveIdempotencyResponse = require("../utils/idempotency.helper");
const pool = require("../config/db");

const createOrder = async (req, res) => {
    const tenantId = req.tenantId;
    const idempotencyKey = req.idempotencyKey;

    try {
        // Simulate order creation
        const order = {
            orderId: "ORD-" + Date.now(),
            product: "Laptop",
            amount: 50000
        };

        const responseBody = {
            success: true,
            message: "Order created successfully",
            order
        };

        await saveIdempotencyResponse(
            tenantId,
            idempotencyKey,
            201,
            responseBody
        );

        return res.status(201).json(responseBody);

    } catch (error) {
        console.error("Create Order Error:", error);

        // Release reservation so the request can be retried
        try {
            await pool.query(
                `DELETE FROM idempotency_keys
                 WHERE tenant_id = $1
                 AND idempotency_key = $2
                 AND status = 'PROCESSING'`,
                [tenantId, idempotencyKey]
            );
        } catch (cleanupError) {
            console.error("Idempotency Cleanup Error:", cleanupError);
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create order"
        });
    }
};

module.exports = { createOrder };
