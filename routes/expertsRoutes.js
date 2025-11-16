const express = require("express");
const { getExperts, getExpertImage } = require("../controllers/expertsController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// Get experts list endpoint (requires authentication)
router.get("/experts", authenticate, getExperts);

// Get expert image endpoint
router.get("/experts/image/:imageId", getExpertImage);

module.exports = router;