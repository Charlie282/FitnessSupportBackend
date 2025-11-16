const { Schema, model } = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const expertSchema = new Schema(
  {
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
    },
    imageId: {
      type: String,
      required: false
    },
    imageUrl: {
      type: String,
      required: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = model("Expert", expertSchema);