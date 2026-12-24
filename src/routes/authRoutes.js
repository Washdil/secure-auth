const express = require("express");
const {
  register,
  login,
  logOut,
  getMe,
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logOut);
router.get("/me", getMe);

module.exports = router;
