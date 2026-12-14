const saveIdempotencyResponse = require("../utils/idempotency.helper");

const createOrder = async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const idempotencyKey = req.idempotencyKey;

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

    return res.status(500).json({
      success: false,
      message: "Failed to create order"
    });
  }
};

module.exports = { createOrder };
