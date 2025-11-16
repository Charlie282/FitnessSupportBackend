const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const expertSchema = new mongoose.Schema({
  expertId: String,
  name: String,
  specialty: String,
  description: String,
  isAI: Boolean,
  instruction: String,
  imageId: String,
  imageUrl: String
}, {
  timestamps: true
});

const Expert = mongoose.model("Expert", expertSchema);

const uploadExpertImages = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    const db = mongoose.connection.db;
    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'expert_images' });

    // Image mappings
    const imageMap = {
      "Rahul": "AVT1.png",
      "Kriti": "AVT2.png"
    };

    const experts = await Expert.find({});
    
    for (const expert of experts) {
      const imageName = imageMap[expert.name];
      if (!imageName) continue;

      const imagePath = path.join(__dirname, "../assets/images", imageName);
      
      if (!fs.existsSync(imagePath)) {
        console.log(`Image not found: ${imagePath}`);
        continue;
      }

      // Check if image already uploaded
      const existingFiles = await bucket.find({ filename: imageName }).toArray();
      let fileId;

      if (existingFiles.length > 0) {
        fileId = existingFiles[0]._id;
        console.log(`Image ${imageName} already exists with ID: ${fileId}`);
      } else {
        // Upload image to GridFS
        const uploadStream = bucket.openUploadStream(imageName, {
          metadata: { expertName: expert.name }
        });

        const readStream = fs.createReadStream(imagePath);
        readStream.pipe(uploadStream);

        fileId = await new Promise((resolve, reject) => {
          uploadStream.on('finish', () => resolve(uploadStream.id));
          uploadStream.on('error', reject);
        });

        console.log(`Uploaded ${imageName} with ID: ${fileId}`);
      }

      // Update expert with image info
      await Expert.updateOne(
        { _id: expert._id },
        {
          imageId: fileId.toString(),
          imageUrl: `/api/experts/image/${fileId}`
        }
      );

      console.log(`Updated expert ${expert.name} with image reference`);
    }

    console.log("Expert images migration completed successfully");

  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
};

// Run migration if called directly
if (require.main === module) {
  uploadExpertImages();
}

module.exports = uploadExpertImages;