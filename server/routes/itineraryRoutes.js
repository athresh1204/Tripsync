
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createActivity,
  getTripItinerary,
  updateActivity,
  deleteActivity,
} = require("../controllers/itineraryController");

// Get all activities for a trip
router.get("/:tripId", protect, getTripItinerary);

// Add a new activity
router.post("/:tripId", protect, createActivity);

// Update an activity
router.put("/:tripId/:activityId", protect, updateActivity);

// Delete an activity
router.delete("/:tripId/:activityId", protect, deleteActivity);

module.exports = router;
