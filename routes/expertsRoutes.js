const express = require("express");
const { getExperts, getExpertImage } = require("../controllers/expertsController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// Get experts list endpoint (public access)
router.get("/experts", getExperts);

// Get expert image endpoint
router.get("/experts/image/:imageId", getExpertImage);

module.exports = router;