const express = require("express");
const router = express.Router();
const dietPlanController = require("../controllers/dietPlanController");
const { authenticate } = require("../middleware/auth");

/**
 * @route   POST /api/diet-plan/get-or-create
 * @desc    Get existing diet plan or create new one
 * @access  Private
 * @body    { planType: "weight_loss" | "weight_gain" | "maintain_weight" }
 */
router.post("/get-or-create", authenticate, dietPlanController.getOrCreateDietPlan.bind(dietPlanController));

/**
 * @route   GET /api/diet-plan
 * @desc    Get existing diet plan
 * @access  Private
 * @query   planType (optional)
 */
router.get("/", authenticate, dietPlanController.getDietPlan.bind(dietPlanController));

/**
 * @route   DELETE /api/diet-plan
 * @desc    Delete diet plan (to regenerate)
 * @access  Private
 * @body    { planType: "weight_loss" | "weight_gain" | "maintain_weight" }
 */
router.delete("/", authenticate, dietPlanController.deleteDietPlan.bind(dietPlanController));

module.exports = router;
