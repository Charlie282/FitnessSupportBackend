"use strict";

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/database");
const User = require("../models/user");

const migrateUserTable = async () => {
  try {
    // Connect to database
    await connectDB();

    // Ensure indexes are created for the User model
    // This will create the collection if it doesn't exist
    await User.createIndexes();

    // Verify the collection exists
    const db = mongoose.connection.db;
    const collections = await db.listCollections({ name: "users" }).toArray();
    
    if (collections.length > 0) {
      // eslint-disable-next-line no-console
      console.log("✓ User table (collection) already exists");
    } else {
      // eslint-disable-next-line no-console
      console.log("✓ User table (collection) created successfully");
    }

    // eslint-disable-next-line no-console
    console.log("✓ User table migration completed successfully");
    
    process.exit(0);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("✗ User table migration failed:", error);
    process.exit(1);
  }
};

migrateUserTable();

