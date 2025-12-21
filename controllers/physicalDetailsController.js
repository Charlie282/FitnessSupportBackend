const PhysicalDetails = require("../models/physicalDetails");
const User = require("../models/user");

const savePhysicalDetails = async (req, res, next) => {
  try {
    const { height, weight, age, gender } = req.body;
    const userId = req.body.userId;
    console.log("userId", userId)
    if (!height || !weight || !age || !gender) {
      return res.status(400).json({
        message: "height, weight, age, and gender are required"
      });
    }
    console.log("userId", userId)
    // Check if user exists in User table
    const allUser = await User.find()
    console.log("allUser", allUser)
    const userExists = await User.findOne({_id :userId});
    console.log("userExists", userExists)
    if (!userExists) {
      return res.status(404).json({
        message: "User not found"
      });
    }
    // Check if physical details already exist for this user
    const existingDetails = await PhysicalDetails.findOne({ userId: userId });
    console.log("existingDetails", existingDetails)
    let physicalDetails;
    if (existingDetails) {
      // Update existing physical details
      physicalDetails = await PhysicalDetails.findOneAndUpdate(
        { userId: userId },
        { height, weight, age, gender },
        { new: true }
      );
    } else {
      // Create new physical details
      physicalDetails = await PhysicalDetails.create({
        userId: userId,
        height,
        weight,
        age,
        gender
      });
    }

    return res.status(200).json({
      message: existingDetails ? "Physical details updated successfully" : "Physical details created successfully",
      data: physicalDetails
    });
  } catch (error) {
    return next(error);
  }
};

const getPhysicalDetails = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const physicalDetails = await PhysicalDetails.findOne({ userId });

    if (!physicalDetails) {
      return res.status(404).json({
        message: "Physical details not found"
      });
    }

    return res.status(200).json({
      message: "Physical details retrieved successfully",
      data: physicalDetails
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  savePhysicalDetails,
  getPhysicalDetails
};