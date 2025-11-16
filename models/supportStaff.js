"use strict";

const { Schema, model } = require("mongoose");

const supportStaffSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"]
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["agent", "supervisor", "admin"],
      default: "agent"
    },
    department: {
      type: String,
      trim: true,
      maxlength: 100
    },
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      maxlength: 50
    },
    status: {
      type: String,
      enum: ["active", "inactive", "on_leave"],
      default: "active"
    },
    phoneNumber: {
      type: String,
      trim: true,
      maxlength: 20
    }
  },
  {
    timestamps: true
  }
);

// Indexes for faster queries
// Note: email and employeeId already have indexes from unique: true
supportStaffSchema.index({ status: 1, role: 1 });

module.exports = model("SupportStaff", supportStaffSchema);

