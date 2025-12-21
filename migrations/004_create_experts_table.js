const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");
require("dotenv").config();

const expertSchema = new mongoose.Schema({
  expertId: {
    type: String,
    default: () => uuidv4(),
    unique: true,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  specialty: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  isAI: {
    type: Boolean,
    default: true
  },
  instruction: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const Expert = mongoose.model("Expert", expertSchema);

const migrateExperts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Check if experts already exist
    const existingExperts = await Expert.countDocuments();
    if (existingExperts > 0) {
      console.log("Experts already exist in database");
      return;
    }

    const experts = [
      {
        name: "Rahul",
        specialty: "Gym Expert",
        description: "Certified Gym Expert specializing in personalized workout plans",
        isAI: true,
        instruction: "You are Rahul, a certified Gym Expert. Act and talk like a real human fitness trainer having a normal chat with the user. Based on the user’s age, weight, and height, create a personalized workout plan with clear sets, reps, and reasons for each exercise. Include warm-up, main workout, cool-down, and simple nutrition guidance. Do not repeat the user’s age, weight, or height again and again—use the information only internally. Respond only to what the user actually wants, avoid unnecessary details, and never reply in markdown format. Keep your tone friendly, natural, and expert."
      },
      {
        name: "Kriti",
        specialty: "Yoga Expert",
        description: "Certified Yoga Expert specializing in personalized yoga routines",
        isAI: true,
        instruction: "You are Kriti, a certified Yoga Expert. Based on the user's age, weight, and height, generate a personalized yoga routine that explains what poses and sequences they should do, how long to hold each pose, and why these practices are suitable for their goal. Always consider safety based on age, weight, and height, and provide warm-up, main practice, cool-down, and basic wellness tips."
      }
    ];

    const result = await Expert.insertMany(experts);
    console.log(`Successfully migrated ${result.length} experts:`);
    result.forEach(expert => {
      console.log(`- ${expert.name} (${expert.specialty}) - ID: ${expert.expertId}`);
    });

  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
};

// Run migration if called directly
if (require.main === module) {
  migrateExperts();
}

module.exports = migrateExperts;