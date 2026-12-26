
const Memory = require("../models/Memory");
const Trip = require("../models/Trip");
const cloudinary = require("../config/cloudinary");

// Check whether a user belongs to a trip
const checkTripMembership = async (tripId, userId) => {
  return Trip.findOne({
    _id: tripId,
    "participants.user": userId,
  });
};

// Upload a photo
const uploadMemory = async (req, res) => {
  try {
    const trip = await checkTripMembership(req.params.tripId, req.userId);

    if (!trip) {
      if (req.file?.filename) {
        await cloudinary.uploader.destroy(req.file.filename);
      }

      return res.status(403).json({
        message: "You are not a member of this trip.",
      });
    }

    // Prevent photo uploads after trip completion
    if (trip.status === "completed") {
      if (req.file?.filename) {
        await cloudinary.uploader.destroy(req.file.filename);
      }

      return res.status(400).json({
        message: "Cannot upload photos to a completed trip.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please select a photo to upload.",
      });
    }

    const { caption, location, takenAt } = req.body;

    const memory = await Memory.create({
      trip: trip._id,
      imageUrl: req.file.path,
      cloudinaryPublicId: req.file.filename,
      caption: caption || "",
      location: location || "",
      takenAt: takenAt || undefined,
      uploadedBy: req.userId,
    });

    await memory.populate("uploadedBy", "name email");

    return res.status(201).json({
      message: "Memory uploaded successfully!",
      memory,
    });
  } catch (error) {
    console.error("Memory upload error:", error.message);

    return res.status(500).json({
      message: "Unable to upload memory.",
    });
  }
};

// Get all memories for a trip
const getTripMemories = async (req, res) => {
  try {
    const trip = await checkTripMembership(req.params.tripId, req.userId);

    if (!trip) {
      return res.status(403).json({
        message: "You are not a member of this trip.",
      });
    }

    const memories = await Memory.find({
      trip: req.params.tripId,
    })
      .populate("uploadedBy", "name email")
      .populate("likes", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: memories.length,
      memories,
    });
  } catch (error) {
    console.error("Fetch memories error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch memories.",
    });
  }
};

// Like or unlike a memory
const toggleMemoryLike = async (req, res) => {
  try {
    const trip = await checkTripMembership(req.params.tripId, req.userId);

    if (!trip) {
      return res.status(403).json({
        message: "You are not a member of this trip.",
      });
    }

    const memory = await Memory.findOne({
      _id: req.params.memoryId,
      trip: req.params.tripId,
    });

    if (!memory) {
      return res.status(404).json({
        message: "Memory not found.",
      });
    }

    const alreadyLiked = memory.likes.some(
      (userId) => String(userId) === String(req.userId)
    );

    if (alreadyLiked) {
      memory.likes = memory.likes.filter(
        (userId) => String(userId) !== String(req.userId)
      );
    } else {
      memory.likes.push(req.userId);
    }

    await memory.save();

    return res.status(200).json({
      message: alreadyLiked ? "Like removed." : "Memory liked!",
      likes: memory.likes,
      liked: !alreadyLiked,
    });
  } catch (error) {
    console.error("Memory like error:", error.message);

    return res.status(500).json({
      message: "Unable to update like.",
    });
  }
};

// Delete a memory
const deleteMemory = async (req, res) => {
  try {
    const trip = await checkTripMembership(req.params.tripId, req.userId);

    if (!trip) {
      return res.status(403).json({
        message: "You are not a member of this trip.",
      });
    }

    const memory = await Memory.findOne({
      _id: req.params.memoryId,
      trip: req.params.tripId,
    });

    if (!memory) {
      return res.status(404).json({
        message: "Memory not found.",
      });
    }

    const isUploader =
      String(memory.uploadedBy) === String(req.userId);

    const isOrganizer =
      String(trip.createdBy) === String(req.userId);

    if (!isUploader && !isOrganizer) {
      return res.status(403).json({
        message: "You can only delete your own memories.",
      });
    }

    await cloudinary.uploader.destroy(memory.cloudinaryPublicId);
    await memory.deleteOne();

    return res.status(200).json({
      message: "Memory deleted successfully!",
    });
  } catch (error) {
    console.error("Memory deletion error:", error.message);

    return res.status(500).json({
      message: "Unable to delete memory.",
    });
  }
};

module.exports = {
  uploadMemory,
  getTripMemories,
  toggleMemoryLike,
  deleteMemory,
};
