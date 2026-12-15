const crypto = require("crypto");
const pool = require("../config/db");

const handleRazorpayWebhook = async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const eventId = req.headers["x-razorpay-event-id"];

    if (!signature || !eventId || !Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook request",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(req.body)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    const event = JSON.parse(req.body.toString("utf8"));

    // Next step: duplicate event check and payment update.
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Check and save unique event ID
      const savedEvent = await client.query(
        `INSERT INTO webhook_events (event_id, event_type)
         VALUES ($1, $2)
         ON CONFLICT (event_id) DO NOTHING
         RETURNING event_id`,
        [eventId, event.event],
      );

      // Duplicate event: don't process again
      if (savedEvent.rowCount === 0) {
        await client.query("COMMIT");

        return res.status(200).json({
          success: true,
          message: "Duplicate event ignored",
        });
      }

      const payment = event.payload?.payment?.entity;

      if (
        event.event === "payment.captured" ||
        event.event === "payment.failed"
      ) {
        if (!payment?.order_id) {
          throw new Error("Payment order ID missing");
        }

        const status = event.event === "payment.captured" ? "PAID" : "FAILED";

        const result = await client.query(
          `UPDATE payments
             SET status = $1,
                 payment_id = COALESCE($2, payment_id)
             WHERE order_id = $3
             RETURNING id`,
          [status, payment.id || null, payment.order_id],
        );

        if (result.rowCount === 0) {
          throw new Error("Payment order not found");
        }
      }

      await client.query("COMMIT");

      return res.status(200).json({
        success: true,
        message: "Webhook processed successfully",
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    return res.status(200).json({
      success: true,
      message: "Webhook signature verified",
      event: event.event,
    });
  } catch (error) {
    console.error("Webhook Error:", error);

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
};

module.exports = { handleRazorpayWebhook };
