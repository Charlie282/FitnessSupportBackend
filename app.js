const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const userRoutes = require("./routes/userRoutes");
const supportStaffRoutes = require("./routes/supportStaffRoutes");
const expertsRoutes = require("./routes/expertsRoutes");
const dietPlanRoutes = require("./routes/dietPlanRoutes");

const app = express();

app.use(cors({
  origin: "*",
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api", userRoutes);
app.use("/api", supportStaffRoutes);
app.use("/api", expertsRoutes);
app.use("/api/diet-plan", dietPlanRoutes);

// Catch-all for non-existent API endpoints
app.use("/api", (req, res) => {
  res.status(404).json({ message: "API URL doesn't exist" });
});

app.use((err, req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ message: err.message || "Internal server error" });
});

module.exports = app;
