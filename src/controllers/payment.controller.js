const razorpay = require("../config/razorpay");
const pool = require("../config/db");
const crypto = require("crypto");

const createPaymentOrder = async (req, res) => {
    try {
        const tenantId = req.tenantId;

        // Next step me order creation logic add karenge
        const { amount, currency = "INR" } = req.body;

if (!amount || !Number.isInteger(amount) || amount <= 0) {
    return res.status(400).json({
        success: false,
        message: "Valid amount in paise is required"
    });
}

const options = {
    amount,
    currency,
    receipt: `receipt_${Date.now()}`
};

const order = await razorpay.orders.create(options);

await pool.query(
    `INSERT INTO payments
     (tenant_id, order_id, amount, currency, status)
     VALUES ($1, $2, $3, $4, $5)`,
    [tenantId, order.id, amount, currency, "CREATED"]
);

return res.status(201).json({
    success: true,
    message: "Payment order created successfully",
    key_id: process.env.RAZORPAY_KEY_ID,
    order
});
    } catch (error) {
        console.error("Payment Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create payment order"
        });
    }
};

const verifyPayment = async (req, res) => {
    try {
        const tenantId = req.tenantId;

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Payment details are required"
            });
        }

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        const expectedBuffer = Buffer.from(expectedSignature, "hex");
        const receivedBuffer = Buffer.from(razorpay_signature, "hex");

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }

        const result = await pool.query(
            `UPDATE payments
             SET payment_id = $1, status = 'PAID'
             WHERE order_id = $2 AND tenant_id = $3
             AND status = 'CREATED'
             RETURNING id, order_id, payment_id, amount, status`,
            [razorpay_payment_id, razorpay_order_id, tenantId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Payment order not found or already processed"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            payment: result.rows[0]
        });

    } catch (error) {
        console.error("Payment Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Payment verification failed"
        });
    }
};

module.exports = {
    createPaymentOrder,
    verifyPayment
};