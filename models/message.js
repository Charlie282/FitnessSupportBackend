"use strict";

const { Schema, model } = require("mongoose");

const messageSchema = new Schema(
  {
    conversationId: {
      type: String,
      required: true,
      index: true
    },
    senderId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "senderType"
    },
    senderType: {
      type: String,
      required: true,
      enum: ["User", "SupportStaff"]
    },
    receiverId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "receiverType"
    },
    receiverType: {
      type: String,
      required: true,
      enum: ["User", "SupportStaff"]
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    readAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// Indexes for faster queries
messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1, receiverId: 1 });
messageSchema.index({ isRead: 1 });

module.exports = model("Message", messageSchema);


