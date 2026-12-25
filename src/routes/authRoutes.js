const express = require("express");
const {
  register,
  login,
  logOut,
  getMe,
} = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");
const authLimit = require("../middleware/rateLimiter");

const router = express.Router();

router.post("/register", authLimit, register);
router.post("/login", authLimit, login);
router.post("/logout", authLimit, logOut);
router.get("/me", getMe, authLimit, protect);

module.exports = router;
