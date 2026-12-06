const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/auth.middleware");
const tenantIsolation = require("../middleware/tenant.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const {
    getOrganizationUsers,
    updateUserRole
} = require("../controllers/organization.controller");

router.get(
    "/users",
    authenticateToken,
    tenantIsolation,
    authorizeRoles("ADMIN"),
    getOrganizationUsers
);

router.patch(
    "/users/:userId/role",
    authenticateToken,
    tenantIsolation,
    authorizeRoles("ADMIN"),
    updateUserRole
);

module.exports = router;