const bcrypt = require("bcrypt");
const SupportStaff = require("../models/supportStaff");
const { generateToken } = require("../utils/jwt");

const registerSupportStaff = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role,
      department,
      employeeId,
      phoneNumber
    } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        message: "firstName, lastName, email, and password are required"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long"
      });
    }

    // Check if email already exists
    const existingStaff = await SupportStaff.findOne({ email: email.toLowerCase() });
    if (existingStaff) {
      return res.status(409).json({ message: "Email already registered" });
    }

    // Check if employeeId already exists (if provided)
    if (employeeId) {
      const existingEmployeeId = await SupportStaff.findOne({ employeeId });
      if (existingEmployeeId) {
        return res.status(409).json({ message: "Employee ID already exists" });
      }
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create support staff
    const supportStaff = await SupportStaff.create({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || "agent",
      department,
      employeeId,
      phoneNumber,
      status: "active"
    });

    // Generate JWT token
    const token = generateToken({
      id: supportStaff._id,
      email: supportStaff.email,
      role: supportStaff.role,
      type: "support_staff"
    });

    // Set token in cookie
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    };
    res.cookie("token", token, cookieOptions);

    return res.status(201).json({
      id: supportStaff._id,
      firstName: supportStaff.firstName,
      lastName: supportStaff.lastName,
      email: supportStaff.email,
      role: supportStaff.role,
      department: supportStaff.department,
      employeeId: supportStaff.employeeId,
      status: supportStaff.status,
      token,
      createdAt: supportStaff.createdAt,
      updatedAt: supportStaff.updatedAt
    });
  } catch (error) {
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(409).json({
        message: `${field} already exists`
      });
    }
    return next(error);
  }
};

const loginSupportStaff = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Find support staff by email
    const supportStaff = await SupportStaff.findOne({ email: email.toLowerCase() });
    if (!supportStaff) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Check if staff is active
    if (supportStaff.status !== "active") {
      return res.status(403).json({ message: "Account is not active" });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, supportStaff.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Generate JWT token
    const token = generateToken({
      id: supportStaff._id,
      email: supportStaff.email,
      role: supportStaff.role,
      type: "support_staff"
    });

    // Set token in cookie
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    };
    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      id: supportStaff._id,
      firstName: supportStaff.firstName,
      lastName: supportStaff.lastName,
      email: supportStaff.email,
      role: supportStaff.role,
      department: supportStaff.department,
      token
    });
  } catch (error) {
    return next(error);
  }
};

const logoutSupportStaff = async (req, res, next) => {
  try {
    // Clear token cookie
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict"
    });

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    return next(error);
  }
};

const getCurrentStaff = async (req, res, next) => {
  try {
    // req.user is set by authenticate middleware
    const staffId = req.user.id;

    // Find support staff and exclude password
    const supportStaff = await SupportStaff.findById(staffId).select("-password");

    if (!supportStaff) {
      return res.status(404).json({ message: "Support staff not found" });
    }

    return res.status(200).json({
      id: supportStaff._id,
      firstName: supportStaff.firstName,
      lastName: supportStaff.lastName,
      email: supportStaff.email,
      role: supportStaff.role,
      department: supportStaff.department,
      employeeId: supportStaff.employeeId,
      status: supportStaff.status,
      phoneNumber: supportStaff.phoneNumber,
      createdAt: supportStaff.createdAt,
      updatedAt: supportStaff.updatedAt
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  registerSupportStaff,
  loginSupportStaff,
  logoutSupportStaff,
  getCurrentStaff
};

