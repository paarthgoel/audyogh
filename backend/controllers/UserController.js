// controllers/UserController.js
const User = require("../models/UserModel");
const Property = require("../models/PropertyModel");
const ResellProperty = require("../models/ResellPropertyModel");
const Service = require("../models/ServicesModel");

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {
  validateRegisterInput,
  validateLoginInput,
} = require("../utils/validation");
const { SECRET_KEY } = require("../utils/env");

// Register a new user
exports.registerUser = async (req, res) => {
  const { isValid, errors } = validateRegisterInput(req.body);
  if (!isValid) {
    return res.status(400).json(errors);
  }

  const {
    firstName,
    lastName,
    phoneNumber,
    email,
    password,
    role = "agent",
  } = req.body;

  if (!["agent", "admin"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  // Admin sign-ups are refused once an admin exists. On a fresh database the
  // first account to sign up becomes the admin, so the site can be set up.
  const adminExists = await User.exists({ role: "admin" });
  if (role === "admin" && adminExists) {
    return res.status(403).json({ message: "Admin sign-up is closed" });
  }
  const finalRole = adminExists ? role : "admin";

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      firstName,
      lastName,
      phoneNumber,
      email,
      password: hashedPassword,
      role: finalRole,
    });
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      SECRET_KEY,
      {
        expiresIn: "24h",
      }
    );

    delete user.password;
    res.status(201).json({
      message: "User registered successfully",
      success: true,
      data: user,
      token,
      role: user.role,
      id: user._id,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// User login
exports.loginUser = async (req, res) => {
  console.log(req.body);
  const { isValid, errors } = validateLoginInput(req.body);
  if (!isValid) {
    return res.status(400).json(errors);
  }

  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(200)
        .json({ message: "User not found", success: false });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      return res
        .status(200)
        .json({ message: "Invalid password", success: false });

    console.log("the user while login", user);
    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      SECRET_KEY,
      {
        expiresIn: "24h",
      }
    );
    res.json({
      message: "Login successful",
      token,
      role: user.role,
      success: true,
      id: user._id,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAdminUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "admin" });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete({ _id: req.params.id });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User deleted successfully", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


exports.getAnalytics = async (req, res) => {
  try {
    // Get all users, properties, resell properties, and services based on user role
    const currRole = req.user.role;
    if (currRole === "admin") {
      const propertyCount = await Property.countDocuments();
      const resellPropertyCount = await ResellProperty.countDocuments();
      const serviceCount = await Service.countDocuments();
      const agentCount = await User.countDocuments({ role: "agent" });
      return res.status(200).json({
        agentCount,
        propertyCount,
        resellPropertyCount,
        serviceCount,
      });
    }
    if (currRole === "agent") {
      const propertyCount = await Property.countDocuments({ agent_id: req.user.id });
      const resellPropertyCount = await ResellProperty.countDocuments({ agent_id: req.user.id });
      const serviceCount = await Service.countDocuments({ agent_id: req.user.id });
      return res.status(200).json({
        propertyCount,
        resellPropertyCount,
        serviceCount,
      });
    }
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}