const express = require("express");
const connecDB = require("./config/db");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const errorHandler = require("./middleware/errorHandler");
require("dotenv").config();
const app = express();

app.use(express.json());
app.use(cookieParser());
connecDB();
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Auth Starter API running");
});

app.use(errorHandler());

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
