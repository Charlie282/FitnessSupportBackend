const express = require("express");
const { registerSupportStaff, loginSupportStaff, logoutSupportStaff, getCurrentStaff } = require("../controllers/supportStaffController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// Registration endpoint for support staff
router.post("/support-staff/register", registerSupportStaff);

// Login endpoint for support staff
router.post("/support-staff/login", loginSupportStaff);

// Logout endpoint for support staff (requires authentication)
router.post("/support-staff/logout", authenticate, logoutSupportStaff);

// Get current support staff profile (requires authentication)
router.get("/support-staff/me", authenticate, getCurrentStaff);

module.exports = router;

