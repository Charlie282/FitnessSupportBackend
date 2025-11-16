const { verifyToken } = require("../utils/jwt");
const User = require("../models/user");
const SupportStaff = require("../models/supportStaff");

/**
 * Socket authentication middleware
 * Verifies JWT token and attaches user info to socket
 */
const socketAuth = async (socket, next) => {
  try {
    // Get token from handshake auth or query
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;

    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }

    // Verify token
    const decoded = verifyToken(token);

    // Find user based on type
    let user = null;
    if (decoded.type === "user") {
      user = await User.findById(decoded.id).select("-password");
    } else if (decoded.type === "support_staff") {
      user = await SupportStaff.findById(decoded.id).select("-password");
    }

    if (!user) {
      return next(new Error("Authentication error: User not found"));
    }

    // Attach user info to socket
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
};

module.exports = socketAuth;


