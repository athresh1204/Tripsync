
const Itinerary = require("../models/Itinerary");
const Trip = require("../models/Trip");

// Check whether the logged-in user belongs to the trip
const checkTripMembership = async (tripId, userId) => {
  return Trip.findOne({
    _id: tripId,
    "participants.user": userId,
  });
};

// Add an activity to the itinerary
const createActivity = async (req, res) => {
  try {
    const { tripId } = req.params;
    const {
      dayNumber,
      date,
      title,
      location,
      startTime,
      endTime,
      description,
    } = req.body;

    if (!/^[0-9a-fA-F]{24}$/.test(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID.",
      });
    }

    if (!dayNumber || !date || !title?.trim()) {
      return res.status(400).json({
        message: "Day number, date and activity title are required.",
      });
    }

    if (!Number.isInteger(Number(dayNumber)) || Number(dayNumber) < 1) {
      return res.status(400).json({
        message: "Day number must be a positive whole number.",
      });
    }

    if (Number.isNaN(Date.parse(date))) {
      return res.status(400).json({
        message: "Please provide a valid activity date.",
      });
    }

    if (startTime && endTime && endTime <= startTime) {
      return res.status(400).json({
        message: "End time must be later than start time.",
      });
    }

    const trip = await checkTripMembership(tripId, req.userId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found or you are not a member.",
      });
    }

    if (trip.status === "completed") {
      return res.status(400).json({
        message: "Cannot add activities to a completed trip.",
      });
    }

    const activityDate = new Date(date);

    if (
      trip.startDate &&
      activityDate < new Date(trip.startDate)
    ) {
      return res.status(400).json({
        message: "Activity date cannot be before the trip start date.",
      });
    }

    if (
      trip.endDate &&
      activityDate > new Date(trip.endDate)
    ) {
      return res.status(400).json({
        message: "Activity date cannot be after the trip end date.",
      });
    }

    const activity = await Itinerary.create({
      trip: tripId,
      dayNumber: Number(dayNumber),
      date: activityDate,
      title: title.trim(),
      location,
      startTime,
      endTime,
      description,
      createdBy: req.userId,
    });

    return res.status(201).json({
      message: "Activity added successfully.",
      activity,
    });
  } catch (error) {
    console.error("Create activity error:", error.message);

    return res.status(500).json({
      message: "Server error while adding activity.",
    });
  }
};

// Get all itinerary activities for a trip
const getTripItinerary = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(tripId)) {
      return res.status(400).json({
        message: "Invalid trip ID.",
      });
    }

    const trip = await checkTripMembership(tripId, req.userId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found or you are not a member.",
      });
    }

    const activities = await Itinerary.find({ trip: tripId })
      .populate("createdBy", "name")
      .sort({ dayNumber: 1, startTime: 1, createdAt: 1 });

    return res.status(200).json({
      count: activities.length,
      activities,
    });
  } catch (error) {
    console.error("Fetch itinerary error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching itinerary.",
    });
  }
};

// Update an itinerary activity
const updateActivity = async (req, res) => {
  try {
    const { tripId, activityId } = req.params;

    if (
      !/^[0-9a-fA-F]{24}$/.test(tripId) ||
      !/^[0-9a-fA-F]{24}$/.test(activityId)
    ) {
      return res.status(400).json({
        message: "Invalid trip or activity ID.",
      });
    }

    const trip = await checkTripMembership(tripId, req.userId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found or you are not a member.",
      });
    }

    if (trip.status === "completed") {
      return res.status(400).json({
        message: "Cannot edit activities in a completed trip.",
      });
    }

    const activity = await Itinerary.findOne({
      _id: activityId,
      trip: tripId,
    });

    if (!activity) {
      return res.status(404).json({
        message: "Activity not found.",
      });
    }

    const allowedFields = [
      "dayNumber",
      "date",
      "title",
      "location",
      "startTime",
      "endTime",
      "description",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        activity[field] = req.body[field];
      }
    });

    if (
      !Number.isInteger(Number(activity.dayNumber)) ||
      Number(activity.dayNumber) < 1
    ) {
      return res.status(400).json({
        message: "Day number must be a positive whole number.",
      });
    }

    if (!activity.title?.trim()) {
      return res.status(400).json({
        message: "Activity title is required.",
      });
    }

    if (Number.isNaN(new Date(activity.date).getTime())) {
      return res.status(400).json({
        message: "Please provide a valid activity date.",
      });
    }

    if (
      activity.startTime &&
      activity.endTime &&
      activity.endTime <= activity.startTime
    ) {
      return res.status(400).json({
        message: "End time must be later than start time.",
      });
    }

    if (
      trip.startDate &&
      new Date(activity.date) < new Date(trip.startDate)
    ) {
      return res.status(400).json({
        message: "Activity date cannot be before the trip start date.",
      });
    }

    if (
      trip.endDate &&
      new Date(activity.date) > new Date(trip.endDate)
    ) {
      return res.status(400).json({
        message: "Activity date cannot be after the trip end date.",
      });
    }

    await activity.save();

    return res.status(200).json({
      message: "Activity updated successfully.",
      activity,
    });
  } catch (error) {
    console.error("Update activity error:", error.message);

    return res.status(500).json({
      message: "Server error while updating activity.",
    });
  }
};

// Delete an itinerary activity
const deleteActivity = async (req, res) => {
  try {
    const { tripId, activityId } = req.params;

    if (
      !/^[0-9a-fA-F]{24}$/.test(tripId) ||
      !/^[0-9a-fA-F]{24}$/.test(activityId)
    ) {
      return res.status(400).json({
        message: "Invalid trip or activity ID.",
      });
    }

    const trip = await checkTripMembership(tripId, req.userId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found or you are not a member.",
      });
    }

    if (trip.status === "completed") {
      return res.status(400).json({
        message: "Cannot delete activities from a completed trip.",
      });
    }

    const activity = await Itinerary.findOneAndDelete({
      _id: activityId,
      trip: tripId,
    });

    if (!activity) {
      return res.status(404).json({
        message: "Activity not found.",
      });
    }

    return res.status(200).json({
      message: "Activity deleted successfully.",
    });
  } catch (error) {
    console.error("Delete activity error:", error.message);

    return res.status(500).json({
      message: "Server error while deleting activity.",
    });
  }
};

module.exports = {
  createActivity,
  getTripItinerary,
  updateActivity,
  deleteActivity,
};
