const rateLimit = require("express-rate-limit");

const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // maximum 10 request from same ip
  message: {
    message:
      "Too many attempts from this IP, Please try again after 15 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = authLimit;
