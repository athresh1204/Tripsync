
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    category: {
      type: String,
      enum: [
        "Food",
        "Transport",
        "Accommodation",
        "Activities",
        "Shopping",
        "Other",
      ],
      default: "Other",
    },

    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    splitBetween: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    date: {
      type: Date,
      default: Date.now,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

expenseSchema.index({ trip: 1, date: -1 });

const Expense = mongoose.model("Expense", expenseSchema);

module.exports = Expense;
