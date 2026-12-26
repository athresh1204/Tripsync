
const mongoose = require("mongoose");

const memorySchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },

    imageUrl: {
      type: String,
      required: true,
    },

    cloudinaryPublicId: {
      type: String,
      required: true,
    },

    caption: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    takenAt: {
      type: Date,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

memorySchema.index({ trip: 1, createdAt: -1 });

const Memory = mongoose.model("Memory", memorySchema);

module.exports = Memory;
