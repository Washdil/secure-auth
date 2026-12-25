const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const {
  generateRefreshToken,
  generateAccessToken,
} = require("../utils/generateTokens");
const sendTokenCookie = require("../utils/sendTokenCookie");
const sendAuthCookies = require("../utils/sendTokenCookie");

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("Hex");
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPass = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPass,
    });

    res.status(201).json({
      message: "User created Successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and Password required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({
        message: "Invalid Credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ message: "Invalid Credential" });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshTokenHash = hashToken(refreshToken);
    await user.save();
    sendTokenCookie(res, accessToken, refreshToken);
    res.status(200).json({
      message: "Login Successfull",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

const refresh = async (req, res) => {
  try {
    const incomingToken = req.cookies.refreshToken;
    if (!incomingToken) {
      return res.status(401).json({ message: "no refresh token provided" });
    }
    let decoded;
    try {
      decoded = jwt.verify(incomingToken, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      return res
        .status(401)
        .json({ message: "invalid or expired refresh token" });
    }

    const user = await User.findById(decoded.id).select("+refreshTokenHash");
    if (!user || !user.refreshTokenHash) {
      return res.status(401).json({ message: "refresh Token not recognized" });
    }

    const incomingHash = hashToken(incomingHash);
    if (incomingHash !== user.refreshTokenHash) {
      user.refreshTokenHash = null;
      await user.save();
      return res
        .status(401)
        .json({ message: "Refresh token detected: please login again" });
    }

    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    sendAuthCookies(res, newAccessToken, newRefreshToken);

    res.status(200).json({ message: "Token refreshed" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
const getMe = async (req, res) => {
  return res.status(200).json({ user: req.user });
};

const logOut = async (req, res) => {
  try {
    const incomingToken = req.cookies.refreshToken;
    if (incomingToken) {
      try {
        const decoded = jwt.verify(
          incomingToken,
          process.env.JWT_REFRESH_SECRET,
        );
        await User.findOneAndUpdate(decoded.id, {
          refreshTokenHash: null,
        });
      } catch (error) {}
      res.cookie("accessToken", "", {
        httpOnly: true,
        expires: new Date(0),
      });

      res.cookie("refreshToken", "", {
        httpOnly: true,
        expires: new Date(0),
        path: "/api/auth/refresh",
      });
    }

    return res.status(200).json({ message: "User logout successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
  logOut,
  refresh,
};
