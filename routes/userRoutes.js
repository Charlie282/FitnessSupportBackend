const express = require("express");
const { registerUser, loginUser, logoutUser, getCurrentUser } = require("../controllers/userController");
const { savePhysicalDetails } = require("../controllers/physicalDetailsController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// Registration endpoint
router.post("/register", registerUser);

// Login endpoint
router.post("/login", loginUser);

// Logout endpoint (requires authentication)
router.post("/logout", authenticate, logoutUser);

// Profile endpoint (requires authentication)
router.get("/profile", authenticate, getCurrentUser);

// Physical details endpoint (requires authentication)
router.post("/physical-details", authenticate, savePhysicalDetails);

module.exports = router;

