"use strict";

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/database");
const SupportStaff = require("../models/supportStaff");

const migrateSupportStaffTable = async () => {
  try {
    // Connect to database
    await connectDB();

    // Ensure indexes are created for the SupportStaff model
    // This will create the collection if it doesn't exist
    await SupportStaff.createIndexes();

    // Verify the collection exists
    const db = mongoose.connection.db;
    const collections = await db.listCollections({ name: "supportstaffs" }).toArray();
    
    if (collections.length > 0) {
      // eslint-disable-next-line no-console
      console.log("✓ SupportStaff table (collection) already exists");
    } else {
      // eslint-disable-next-line no-console
      console.log("✓ SupportStaff table (collection) created successfully");
    }

    // eslint-disable-next-line no-console
    console.log("✓ SupportStaff table migration completed successfully");
    
    process.exit(0);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("✗ SupportStaff table migration failed:", error);
    process.exit(1);
  }
};

migrateSupportStaffTable();


