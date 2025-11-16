"use strict";

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/database");
const Message = require("../models/message");

const migrateMessageTable = async () => {
  try {
    // Connect to database
    await connectDB();

    // Ensure indexes are created for the Message model
    // This will create the collection if it doesn't exist
    await Message.createIndexes();

    // Verify the collection exists
    const db = mongoose.connection.db;
    const collections = await db.listCollections({ name: "messages" }).toArray();
    
    if (collections.length > 0) {
      // eslint-disable-next-line no-console
      console.log("✓ Message table (collection) already exists");
    } else {
      // eslint-disable-next-line no-console
      console.log("✓ Message table (collection) created successfully");
    }

    // eslint-disable-next-line no-console
    console.log("✓ Message table migration completed successfully");
    
    process.exit(0);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("✗ Message table migration failed:", error);
    process.exit(1);
  }
};

migrateMessageTable();

