
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createExpense,
  getTripExpenses,
  deleteExpense,
} = require("../controllers/expenseController");

// Get all expenses for a trip
router.get("/:tripId", protect, getTripExpenses);

// Add a new expense
router.post("/:tripId", protect, createExpense);

// Delete an expense
router.delete("/:tripId/:expenseId", protect, deleteExpense);

module.exports = router;

