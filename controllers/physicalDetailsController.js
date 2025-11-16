const PhysicalDetails = require("../models/physicalDetails");

const savePhysicalDetails = async (req, res, next) => {
  try {
    const { height, weight, age, gender, activityLevel } = req.body;
    const userId = req.user.id;

    if (!height || !weight || !age || !gender || !activityLevel) {
      return res.status(400).json({
        message: "height, weight, age, gender, and activityLevel are required"
      });
    }

    const physicalDetails = await PhysicalDetails.findOneAndUpdate(
      { userId },
      { height, weight, age, gender, activityLevel },
      { new: true, upsert: true }
    );

    return res.status(200).json({
      message: "Physical details saved successfully",
      data: physicalDetails
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  savePhysicalDetails
};