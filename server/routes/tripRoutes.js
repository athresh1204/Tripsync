
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createTrip,
  getMyTrips,
  getTripById,
  joinTrip,
  removeParticipant,
  completeTrip,
} = require("../controllers/tripController");

// Create a new trip
router.post("/", protect, createTrip);

// Get all trips of logged-in user
router.get("/my-trips", protect, getMyTrips);

// Join a trip using invite code
router.post("/join", protect, joinTrip);

// Complete a trip (organizer only)
router.put("/:tripId/complete", protect, completeTrip);

// Remove a participant (organizer only)
router.delete("/:tripId/participants/:userId", protect, removeParticipant);

// Get details of a specific trip
router.get("/:tripId", protect, getTripById);

module.exports = router;
