const express = require("express");
const router = express.Router();

const {
    createTenant,
    getAllTenants
} = require("../controllers/tenant.controller");

router.post("/register", createTenant);
router.get("/", getAllTenants);

module.exports = router;