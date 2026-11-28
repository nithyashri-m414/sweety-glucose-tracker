const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { addReading, getReadings, updateReading, deleteReading } = require("../controllers/readingController");

// Add a new glucose reading
router.post("/", authMiddleware, addReading);

// Get all glucose readings for the logged-in user
router.get("/", authMiddleware, getReadings);

//Update the readingds
router.put("/:id", authMiddleware, updateReading);

// Delete a glucose reading by ID
router.delete("/:id", authMiddleware, deleteReading);

module.exports = router;