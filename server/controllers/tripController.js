
const Trip = require("../models/Trip");

// Create a new trip
const createTrip = async (req, res) => {
  try {
    const { title, destination, description, startDate, endDate } = req.body;

    if (!title || !destination) {
      return res.status(400).json({
        message: "Trip title and destination are required.",
      });
    }

    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        message: "End date cannot be before start date.",
      });
    }

    const trip = await Trip.create({
      title: title.trim(),
      destination: destination.trim(),
      description,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      createdBy: req.userId,
      participants: [
        {
          user: req.userId,
          role: "organizer",
        },
      ],
    });

    return res.status(201).json({
      message: "Trip created successfully!",
      trip,
    });
  } catch (error) {
    console.error("Create trip error:", error.message);

    return res.status(500).json({
      message: "Server error while creating trip.",
    });
  }
};

// Get all trips belonging to the logged-in user
const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({
      "participants.user": req.userId,
    })
      .populate("createdBy", "name email")
      .populate("participants.user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: trips.length,
      trips,
    });
  } catch (error) {
    console.error("Fetch trips error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching trips.",
    });
  }
};

// Get details of one particular trip
const getTripById = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID.",
      });
    }

    const trip = await Trip.findOne({
      _id: tripId,
      "participants.user": req.userId,
    })
      .populate("createdBy", "name email")
      .populate("participants.user", "name email");

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found or you are not a member of this trip.",
      });
    }

    return res.status(200).json({
      trip,
    });
  } catch (error) {
    console.error("Fetch trip details error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching trip details.",
    });
  }
};

// Join a trip using an invite code
const joinTrip = async (req, res) => {
  try {
    const { inviteCode } = req.body;

    if (!inviteCode || !inviteCode.trim()) {
      return res.status(400).json({
        message: "Please provide an invite code.",
      });
    }

    const trip = await Trip.findOne({
      inviteCode: inviteCode.trim().toUpperCase(),
    });

    if (!trip) {
      return res.status(404).json({
        message: "Invalid invite code. No trip found.",
      });
    }

    if (trip.status === "completed") {
      return res.status(400).json({
        message: "You cannot join a completed trip.",
      });
    }

    const alreadyJoined = trip.participants.some(
      (participant) =>
        participant.user.toString() === req.userId.toString()
    );

    if (alreadyJoined) {
      return res.status(409).json({
        message: "You are already a member of this trip.",
      });
    }

    trip.participants.push({
      user: req.userId,
      role: "member",
    });

    await trip.save();

    await trip.populate("createdBy", "name email");
    await trip.populate("participants.user", "name email");

    return res.status(200).json({
      message: "You have successfully joined the trip!",
      trip,
    });
  } catch (error) {
    console.error("Join trip error:", error.message);

    return res.status(500).json({
      message: "Server error while joining trip.",
    });
  }
};

// Remove a participant (organizer only)
const removeParticipant = async (req, res) => {
  try {
    const { tripId, userId } = req.params;

    if (
      !/^[0-9a-fA-F]{24}$/.test(tripId) ||
      !/^[0-9a-fA-F]{24}$/.test(userId)
    ) {
      return res.status(400).json({
        message: "Invalid trip or user ID.",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found.",
      });
    }

    if (trip.status === "completed") {
      return res.status(400).json({
        message: "Participants cannot be removed from a completed trip.",
      });
    }

    if (trip.createdBy.toString() !== req.userId.toString()) {
      return res.status(403).json({
        message: "Only the trip organizer can remove participants.",
      });
    }

    if (trip.createdBy.toString() === userId) {
      return res.status(400).json({
        message: "The trip organizer cannot be removed.",
      });
    }

    const participantExists = trip.participants.some(
      (participant) => participant.user.toString() === userId
    );

    if (!participantExists) {
      return res.status(404).json({
        message: "Participant not found in this trip.",
      });
    }

    trip.participants = trip.participants.filter(
      (participant) => participant.user.toString() !== userId
    );

    await trip.save();

    await trip.populate("createdBy", "name email");
    await trip.populate("participants.user", "name email");

    return res.status(200).json({
      message: "Participant removed successfully.",
      trip,
    });
  } catch (error) {
    console.error("Remove participant error:", error.message);

    return res.status(500).json({
      message: "Server error while removing participant.",
    });
  }
};

// Complete a trip (organizer only)
const completeTrip = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID.",
      });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found.",
      });
    }

    if (trip.createdBy.toString() !== req.userId.toString()) {
      return res.status(403).json({
        message: "Only the trip organizer can complete this trip.",
      });
    }

    if (trip.status === "completed") {
      return res.status(400).json({
        message: "This trip is already completed.",
      });
    }

    trip.status = "completed";

    await trip.save();

    await trip.populate("createdBy", "name email");
    await trip.populate("participants.user", "name email");

    return res.status(200).json({
      message: "Trip completed successfully!",
      trip,
    });
  } catch (error) {
    console.error("Complete trip error:", error.message);

    return res.status(500).json({
      message: "Server error while completing trip.",
    });
  }
};

module.exports = {
  createTrip,
  getMyTrips,
  getTripById,
  joinTrip,
  removeParticipant,
  completeTrip,
};
