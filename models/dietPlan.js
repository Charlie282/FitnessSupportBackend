const mongoose = require("mongoose");

const mealSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    items: [{
        food: String,
        quantity: String,
        calories: Number,
        protein: Number,
        carbs: Number,
        fats: Number
    }],
    totalCalories: Number,
    notes: String
}, { _id: false });

const dietPlanSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    planType: {
        type: String,
        enum: ["weight_loss", "weight_gain", "maintain_weight"],
        required: true
    },
    targetCalories: {
        type: Number,
        required: true
    },
    meals: [mealSchema],
    macroTargets: {
        protein: Number,
        carbs: Number,
        fats: Number
    },
    guidelines: [String],
    generatedBy: {
        type: String,
        default: "AI"
    },
    userDetails: {
        age: Number,
        weight: Number,
        height: Number,
        gender: String
    }
}, {
    timestamps: true
});

// Index for faster queries
dietPlanSchema.index({ userId: 1, planType: 1 });

module.exports = mongoose.model("DietPlan", dietPlanSchema);
