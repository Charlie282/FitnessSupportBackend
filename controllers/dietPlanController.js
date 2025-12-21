const DietPlan = require("../models/dietPlan");
const PhysicalDetails = require("../models/physicalDetails");
const geminiService = require("../services/geminiService");

class DietPlanController {
    /**
     * Get or create diet plan for a user
     * If plan exists in DB, return it
     * If not, generate using AI and store in DB
     */
    async getOrCreateDietPlan(req, res) {
        try {
            const userId = req.user.id;
            const { planType } = req.body;

            // Validate plan type
            if (!planType || !["weight_loss", "weight_gain", "maintain_weight"].includes(planType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid plan type. Must be 'weight_loss', 'weight_gain', or 'maintain_weight'"
                });
            }

            // Check if diet plan already exists for this user and plan type
            let dietPlan = await DietPlan.findOne({ userId, planType });

            if (dietPlan) {
                console.log("Diet plan found in database");
                return res.status(200).json({
                    success: true,
                    message: "Diet plan retrieved from database",
                    data: dietPlan,
                    fromCache: true
                });
            }

            // If not found, get user's physical details
            const physicalDetails = await PhysicalDetails.findOne({ userId });
            console.log("Physical details:", physicalDetails);

            if (!physicalDetails) {
                return res.status(404).json({
                    success: false,
                    message: "Physical details not found. Please complete your profile first."
                });
            }

            // Calculate BMR (Basal Metabolic Rate) using Mifflin-St Jeor Equation
            const bmr = this.calculateBMR(
                physicalDetails.weight,
                physicalDetails.height,
                physicalDetails.age,
                physicalDetails.gender
            );

            // Calculate target calories based on plan type
            const targetCalories = this.calculateTargetCalories(bmr, planType);

            // Generate diet plan using AI
            console.log("Generating new diet plan using AI...");
            const aiGeneratedPlan = await this.generateDietPlanWithAI(
                physicalDetails,
                planType,
                targetCalories
            );

            // Create and save new diet plan
            dietPlan = new DietPlan({
                userId,
                planType,
                targetCalories,
                meals: aiGeneratedPlan.meals,
                macroTargets: aiGeneratedPlan.macroTargets,
                guidelines: aiGeneratedPlan.guidelines,
                userDetails: {
                    age: physicalDetails.age,
                    weight: physicalDetails.weight,
                    height: physicalDetails.height,
                    gender: physicalDetails.gender
                }
            });

            await dietPlan.save();

            return res.status(201).json({
                success: true,
                message: "Diet plan created and saved successfully",
                data: dietPlan,
                fromCache: false
            });

        } catch (error) {
            console.error("Error in getOrCreateDietPlan:", error);
            return res.status(500).json({
                success: false,
                message: "Failed to get or create diet plan",
                error: error.message
            });
        }
    }

    /**
     * Get existing diet plan for a user
     */
    async getDietPlan(req, res) {
        try {
            const userId = req.user.id;
            const { planType } = req.query;

            const query = { userId };
            if (planType) {
                query.planType = planType;
            }

            const dietPlan = await DietPlan.findOne(query);

            if (!dietPlan) {
                return res.status(404).json({
                    success: false,
                    message: "Diet plan not found"
                });
            }

            return res.status(200).json({
                success: true,
                data: dietPlan
            });

        } catch (error) {
            console.error("Error in getDietPlan:", error);
            return res.status(500).json({
                success: false,
                message: "Failed to get diet plan",
                error: error.message
            });
        }
    }

    /**
     * Delete diet plan (to regenerate)
     */
    async deleteDietPlan(req, res) {
        try {
            const userId = req.user.id;
            const { planType } = req.body;

            if (!planType) {
                return res.status(400).json({
                    success: false,
                    message: "Plan type is required"
                });
            }

            const result = await DietPlan.deleteOne({ userId, planType });

            if (result.deletedCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Diet plan not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Diet plan deleted successfully"
            });

        } catch (error) {
            console.error("Error in deleteDietPlan:", error);
            return res.status(500).json({
                success: false,
                message: "Failed to delete diet plan",
                error: error.message
            });
        }
    }

    /**
     * Calculate BMR using Mifflin-St Jeor Equation
     */
    calculateBMR(weight, height, age, gender) {
        let bmr;
        if (gender === "male") {
            bmr = 10 * weight + 6.25 * height - 5 * age + 5;
        } else if (gender === "female") {
            bmr = 10 * weight + 6.25 * height - 5 * age - 161;
        } else {
            // For "other", use average of male and female
            bmr = 10 * weight + 6.25 * height - 5 * age - 78;
        }
        return Math.round(bmr);
    }

    /**
     * Calculate target calories based on plan type
     */
    calculateTargetCalories(bmr, planType) {
        // Assuming moderate activity level (1.55 multiplier)
        const tdee = Math.round(bmr * 1.55);

        switch (planType) {
            case "weight_loss":
                return Math.round(tdee - 500); // 500 calorie deficit
            case "weight_gain":
                return Math.round(tdee + 500); // 500 calorie surplus
            case "maintain_weight":
                return tdee;
            default:
                return tdee;
        }
    }

    /**
     * Generate diet plan using AI
     */
    async generateDietPlanWithAI(physicalDetails, planType, targetCalories) {
        const planTypeText = planType.replace("_", " ");

        const instruction = `You are a professional nutritionist. Create a detailed daily diet plan for ${planTypeText}.

User Details:
- Age: ${physicalDetails.age} years
- Weight: ${physicalDetails.weight} kg
- Height: ${physicalDetails.height} cm
- Gender: ${physicalDetails.gender}
- Target Calories: ${targetCalories} kcal/day

Please provide a diet plan in the following JSON format (respond ONLY with valid JSON, no markdown):
{
  "meals": [
    {
      "name": "Breakfast",
      "time": "8:00 AM",
      "items": [
        {
          "food": "Oatmeal",
          "quantity": "1 cup",
          "calories": 150,
          "protein": 5,
          "carbs": 27,
          "fats": 3
        }
      ],
      "totalCalories": 150,
      "notes": "Start your day with complex carbs"
    }
  ],
  "macroTargets": {
    "protein": 150,
    "carbs": 200,
    "fats": 60
  },
  "guidelines": [
    "Drink 8-10 glasses of water daily",
    "Avoid processed foods"
  ]
}

Create 5-6 meals (Breakfast, Mid-Morning Snack, Lunch, Evening Snack, Dinner, and optionally Pre-Bed Snack).
Ensure the total calories match the target of ${targetCalories} kcal.`;

        try {
            const aiResponse = await geminiService.generateResponse(instruction, "", {});

            // Parse the AI response
            // Remove markdown code blocks if present
            let cleanedResponse = aiResponse.trim();
            if (cleanedResponse.startsWith("```json")) {
                cleanedResponse = cleanedResponse.replace(/```json\n?/g, "").replace(/```\n?/g, "");
            } else if (cleanedResponse.startsWith("```")) {
                cleanedResponse = cleanedResponse.replace(/```\n?/g, "");
            }

            const parsedPlan = JSON.parse(cleanedResponse);

            return parsedPlan;
        } catch (error) {
            console.error("Error generating AI diet plan:", error);
            // Return a default plan if AI fails
            return this.getDefaultDietPlan(targetCalories, planType);
        }
    }

    /**
     * Fallback default diet plan
     */
    getDefaultDietPlan(targetCalories, planType) {
        const caloriesPerMeal = Math.round(targetCalories / 5);

        return {
            meals: [
                {
                    name: "Breakfast",
                    time: "8:00 AM",
                    items: [
                        {
                            food: "Oatmeal with fruits",
                            quantity: "1 bowl",
                            calories: caloriesPerMeal,
                            protein: Math.round(caloriesPerMeal * 0.15 / 4),
                            carbs: Math.round(caloriesPerMeal * 0.50 / 4),
                            fats: Math.round(caloriesPerMeal * 0.35 / 9)
                        }
                    ],
                    totalCalories: caloriesPerMeal,
                    notes: "Start your day with energy"
                },
                {
                    name: "Mid-Morning Snack",
                    time: "11:00 AM",
                    items: [
                        {
                            food: "Mixed nuts",
                            quantity: "30g",
                            calories: caloriesPerMeal,
                            protein: Math.round(caloriesPerMeal * 0.15 / 4),
                            carbs: Math.round(caloriesPerMeal * 0.30 / 4),
                            fats: Math.round(caloriesPerMeal * 0.55 / 9)
                        }
                    ],
                    totalCalories: caloriesPerMeal,
                    notes: "Healthy fats and protein"
                },
                {
                    name: "Lunch",
                    time: "1:00 PM",
                    items: [
                        {
                            food: "Grilled chicken with rice and vegetables",
                            quantity: "1 plate",
                            calories: caloriesPerMeal,
                            protein: Math.round(caloriesPerMeal * 0.30 / 4),
                            carbs: Math.round(caloriesPerMeal * 0.45 / 4),
                            fats: Math.round(caloriesPerMeal * 0.25 / 9)
                        }
                    ],
                    totalCalories: caloriesPerMeal,
                    notes: "Balanced meal with protein"
                },
                {
                    name: "Evening Snack",
                    time: "5:00 PM",
                    items: [
                        {
                            food: "Greek yogurt with berries",
                            quantity: "1 cup",
                            calories: caloriesPerMeal,
                            protein: Math.round(caloriesPerMeal * 0.25 / 4),
                            carbs: Math.round(caloriesPerMeal * 0.50 / 4),
                            fats: Math.round(caloriesPerMeal * 0.25 / 9)
                        }
                    ],
                    totalCalories: caloriesPerMeal,
                    notes: "Protein-rich snack"
                },
                {
                    name: "Dinner",
                    time: "8:00 PM",
                    items: [
                        {
                            food: "Fish with quinoa and salad",
                            quantity: "1 plate",
                            calories: caloriesPerMeal,
                            protein: Math.round(caloriesPerMeal * 0.30 / 4),
                            carbs: Math.round(caloriesPerMeal * 0.40 / 4),
                            fats: Math.round(caloriesPerMeal * 0.30 / 9)
                        }
                    ],
                    totalCalories: caloriesPerMeal,
                    notes: "Light dinner for better sleep"
                }
            ],
            macroTargets: {
                protein: Math.round(targetCalories * 0.25 / 4),
                carbs: Math.round(targetCalories * 0.45 / 4),
                fats: Math.round(targetCalories * 0.30 / 9)
            },
            guidelines: [
                "Drink 8-10 glasses of water daily",
                "Avoid processed and sugary foods",
                "Eat meals at regular intervals",
                "Include variety of fruits and vegetables",
                "Get adequate sleep (7-8 hours)"
            ]
        };
    }
}

module.exports = new DietPlanController();
