const express = require("express");
const authRoutes = require("./routes/authRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const readingRoutes = require("./routes/readingRoutes");
const reportRoutes = require("./routes/reportRoutes");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to Sweety Blood Glucose Tracker API",
    status: "Server is running",
  });
});

app.get("/api/auth/profile", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Access granted!",
        user: req.user
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Sweety server running on port ${PORT}`);
});