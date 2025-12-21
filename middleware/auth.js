const { verifyToken } = require("../utils/jwt");

/**
 * Authentication middleware to verify JWT token
 * Checks both Authorization header and cookies
 */
const authenticate = (req, res, next) => {
  try {
    let token = null;

    // Try to get token from Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7); // Remove "Bearer " prefix
    }

    // If no token in header, try to get from cookies
    if (!token && req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(403).json({ message: "No token provided" });
    }

    // Verify token
    const decoded = verifyToken(token);

    // Attach user info to request object
    req.user = decoded;

    next();
  } catch (error) {
    return res.status(403).json({ message: error.message || "Invalid token" });
  }
};

/**
 * Optional authentication - doesn't fail if no token provided
 * Checks both Authorization header and cookies
 */
const optionalAuth = (req, res, next) => {
  try {
    let token = null;

    // Try to get token from Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }

    // If no token in header, try to get from cookies
    if (!token && req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (token) {
      const decoded = verifyToken(token);
      req.user = decoded;
    }

    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

module.exports = {
  authenticate,
  optionalAuth
};

