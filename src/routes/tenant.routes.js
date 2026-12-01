const express = require("express");
const router = express.Router();

const { createTenant } = require("../controllers/tenant.controller");

router.post("/register", createTenant);

module.exports = router;