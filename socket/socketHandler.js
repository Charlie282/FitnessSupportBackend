const Message = require("../models/message");
const User = require("../models/user");
const SupportStaff = require("../models/supportStaff");

/**
 * Generate conversation ID between two users
 */
const generateConversationId = (userId1, userType1, userId2, userType2) => {
  // Sort IDs to ensure consistent conversation ID regardless of order
  const ids = [`${userType1}_${userId1}`, `${userType2}_${userId2}`].sort();
  return ids.join("_");
};

/**
 * Initialize socket handlers
 */
const initializeSocket = (io) => {
  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;

      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      const { verifyToken } = require("../utils/jwt");
      const decoded = verifyToken(token);

      let user = null;
      if (decoded.type === "user") {
        user = await User.findById(decoded.id).select("-password");
      } else if (decoded.type === "support_staff") {
        user = await SupportStaff.findById(decoded.id).select("-password");
      }

      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      socket.user = {
        id: user._id.toString(),
        email: user.email,
        type: decoded.type,
        role: user.role || null,
        firstName: user.firstName,
        lastName: user.lastName
      };

      next();
    } catch (error) {
      next(new Error(`Authentication error: ${error.message}`));
    }
  });

  io.on("connection", async socket => {
    // Store io instance for use in handlers
    const socketIO = io;
    // eslint-disable-next-line no-console
    console.log(`User connected: ${socket.user.email} (${socket.user.type})`);

    // Join user's personal room
    socket.join(`user_${socket.user.id}`);

    // If support staff, join support staff room
    if (socket.user.type === "support_staff") {
      socket.join("support_staff_room");
    }

    // Fetch and store physical details for regular users on connection
    if (socket.user.type === "user") {
      try {
        const PhysicalDetails = require("../models/physicalDetails");

        // Get userId from query parameters or fall back to authenticated user id
        const userId = socket.handshake.query?.userid || socket.user.id;

        // eslint-disable-next-line no-console
        console.log(`Fetching physical details for userId: ${userId}`);

        const physicalDetails = await PhysicalDetails.findOne({ userId: userId });

        // Store physical details in socket object for reuse
        socket.physicalDetails = physicalDetails;

        // eslint-disable-next-line no-console
        console.log(`Physical details ${physicalDetails ? 'loaded' : 'not found'} for user: ${socket.user.email}`);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Error fetching physical details:", error);
        socket.physicalDetails = null;
      }
    }

    // Handle joining a conversation
    socket.on("join_conversation", async ({ otherUserId, otherUserType }) => {
      try {
        const conversationId = generateConversationId(
          socket.user.id,
          socket.user.type,
          otherUserId,
          otherUserType
        );

        socket.join(conversationId);
        // eslint-disable-next-line no-console
        console.log(`${socket.user.email} joined conversation: ${conversationId}`);

        // Emit confirmation
        socket.emit("conversation_joined", { conversationId });
      } catch (error) {
        socket.emit("error", { message: "Failed to join conversation" });
      }
    });

    // Handle connecting to expert
    socket.on("connect_to_expert", async ({ expertId }) => {
      try {
        const Expert = require("../models/expert");
        const expert = await Expert.findOne({ expertId });

        if (!expert) {
          return socket.emit("error", { message: "Expert not found" });
        }

        const conversationId = `user_${socket.user.id}_expert_${expertId}`;
        socket.join(conversationId);

        socket.emit("expert_connected", {
          conversationId,
          expert: {
            expertId: expert.expertId,
            name: expert.name,
            specialty: expert.specialty,
            description: expert.description
          }
        });
      } catch (error) {
        socket.emit("error", { message: "Failed to connect to expert" });
      }
    });

    // Handle sending message to expert
    socket.on("send_message_to_expert", async ({ expertId, message }) => {
      try {
        if (!message || !message.trim()) {
          return socket.emit("error", { message: "Message cannot be empty" });
        }

        const Expert = require("../models/expert");
        const geminiService = require("../services/geminiService");
        const expert = await Expert.findOne({ expertId });

        if (!expert) {
          return socket.emit("error", { message: "Expert not found" });
        }

        const conversationId = `user_${socket.user.id}_expert_${expertId}`;

        // Emit user message
        socket.emit("message_sent", {
          conversationId,
          message: {
            sender: "user",
            content: message,
            timestamp: new Date()
          }
        });

        // Use physical details stored in socket object
        // eslint-disable-next-line no-console
        console.log("Using stored physical details:", socket.physicalDetails);

        // Generate AI response using Gemini
        try {
          const aiResponse = await geminiService.generateResponse(
            expert.instruction,
            message,
            socket.physicalDetails
          );

          socket.emit("expert_response", {
            conversationId,
            message: {
              sender: "expert",
              expertName: expert.name,
              content: aiResponse,
              timestamp: new Date()
            }
          });
        } catch (aiError) {
          socket.emit("expert_response", {
            conversationId,
            message: {
              sender: "expert",
              expertName: expert.name,
              content: `Hello! I'm ${expert.name}, your ${expert.specialty}. I'm currently experiencing technical difficulties. Please try again in a moment.`,
              timestamp: new Date()
            }
          });
        }

      } catch (error) {
        socket.emit("error", { message: "Failed to send message to expert" });
      }
    });

    // Handle sending a message
    socket.on("send_message", async ({ receiverId, receiverType, message }) => {
      try {
        if (!message || !message.trim()) {
          return socket.emit("error", { message: "Message cannot be empty" });
        }

        const conversationId = generateConversationId(
          socket.user.id,
          socket.user.type,
          receiverId,
          receiverType
        );

        // Create message in database
        const newMessage = await Message.create({
          conversationId,
          senderId: socket.user.id,
          senderType: socket.user.type === "user" ? "User" : "SupportStaff",
          receiverId,
          receiverType: receiverType === "user" ? "User" : "SupportStaff",
          message: message.trim()
        });

        // Populate sender info
        const populatedMessage = await Message.findById(newMessage._id)
          .populate("senderId", "firstName lastName email")
          .populate("receiverId", "firstName lastName email");

        // Emit to receiver
        socketIO.to(`user_${receiverId}`).emit("new_message", {
          message: populatedMessage,
          conversationId
        });

        // Emit confirmation to sender
        socket.emit("message_sent", {
          message: populatedMessage,
          conversationId
        });

        // eslint-disable-next-line no-console
        console.log(`Message sent from ${socket.user.email} to ${receiverId}`);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Error sending message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Handle typing indicator
    socket.on("typing", ({ receiverId, isTyping }) => {
      socket.to(`user_${receiverId}`).emit("user_typing", {
        senderId: socket.user.id,
        senderName: `${socket.user.firstName} ${socket.user.lastName}`,
        isTyping
      });
    });

    // Handle getting conversation history
    socket.on("get_conversation", async ({ otherUserId, otherUserType }) => {
      try {
        const conversationId = generateConversationId(
          socket.user.id,
          socket.user.type,
          otherUserId,
          otherUserType
        );

        const messages = await Message.find({ conversationId })
          .populate("senderId", "firstName lastName email")
          .populate("receiverId", "firstName lastName email")
          .sort({ createdAt: 1 })
          .limit(100); // Limit to last 100 messages

        socket.emit("conversation_history", {
          conversationId,
          messages
        });
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Error getting conversation:", error);
        socket.emit("error", { message: "Failed to get conversation history" });
      }
    });

    // Handle marking messages as read
    socket.on("mark_read", async ({ conversationId }) => {
      try {
        await Message.updateMany(
          {
            conversationId,
            receiverId: socket.user.id,
            isRead: false
          },
          {
            isRead: true,
            readAt: new Date()
          }
        );

        socket.emit("messages_read", { conversationId });
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Error marking messages as read:", error);
        socket.emit("error", { message: "Failed to mark messages as read" });
      }
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      // eslint-disable-next-line no-console
      console.log(`User disconnected: ${socket.user.email}`);
    });
  });
};

module.exports = initializeSocket;

