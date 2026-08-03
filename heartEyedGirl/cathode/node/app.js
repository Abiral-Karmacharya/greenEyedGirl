const express = require("express");
const path = require("path");
const authRoutes = require(`${path.join(__dirname, "routes/route.js")}`);
require("dotenv").config();

const app = express();

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount routes
app.use("/api", authRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
