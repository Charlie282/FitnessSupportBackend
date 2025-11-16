const Expert = require("../models/expert");
const mongoose = require("mongoose");

const getExperts = async (req, res, next) => {
  try {
    const experts = await Expert.find({});
    console.log("experts" , experts)
    return res.status(200).json({
      message: "Experts retrieved successfully",
      data: experts
    });
  } catch (error) {
    return next(error);
  }
};

const getExpertImage = async (req, res, next) => {
  try {
    const { imageId } = req.params;
    const db = mongoose.connection.db;
    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'expert_images' });
    
    const downloadStream = bucket.openDownloadStream(new mongoose.Types.ObjectId(imageId));
    
    downloadStream.on('error', () => {
      return res.status(404).json({ message: "Image not found" });
    });
    
    res.set('Content-Type', 'image/png');
    downloadStream.pipe(res);
  } catch (error) {
    return next(error);
  }
};



module.exports = {
  getExperts,
  getExpertImage
};