const express = require("express");
const {
  register,
  login,
  logOut,
  getMe,
} = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logOut);
router.get("/me", getMe, protect);

module.exports = router;
