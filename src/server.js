const express = require("express");
const connecDB = require("./config/db");
require("dotenv").config();
const app = express();
app.use(express.json());
connecDB();

app.get("/", (req, res) => {
  res.send("Auth Starter API running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
