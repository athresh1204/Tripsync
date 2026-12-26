
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  uploadMemory,
  getTripMemories,
  toggleMemoryLike,
  deleteMemory,
} = require("../controllers/memoryController");

// Get all memories for a trip
router.get("/:tripId", protect, getTripMemories);

// Upload a photo
router.post("/:tripId", protect, upload.single("photo"), uploadMemory);

// Like or unlike a memory
router.put("/:tripId/:memoryId/like", protect, toggleMemoryLike);

// Delete a memory
router.delete("/:tripId/:memoryId", protect, deleteMemory);

module.exports = router;
