
const Expense = require("../models/Expense");
const Trip = require("../models/Trip");

// Check whether a user belongs to a trip
const checkTripMembership = async (tripId, userId) => {
  return Trip.findOne({
    _id: tripId,
    "participants.user": userId,
  });
};

// Add a new expense
const createExpense = async (req, res) => {
  try {
    const { title, amount, category, paidBy, splitBetween, date, notes } =
      req.body;

    const { tripId } = req.params;

    if (!title || amount === undefined || !paidBy) {
      return res.status(400).json({
        message: "Title, amount and payer are required.",
      });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        message: "Please enter a valid expense amount.",
      });
    }

    const trip = await checkTripMembership(tripId, req.userId);

    if (!trip) {
      return res.status(403).json({
        message: "You are not a member of this trip.",
      });
    }

    if (trip.status === "completed") {
      return res.status(400).json({
        message: "Expenses cannot be added to a completed trip.",
      });
    }

    const participantIds = trip.participants.map((p) =>
      p.user.toString()
    );

    if (!participantIds.includes(paidBy)) {
      return res.status(400).json({
        message: "The selected payer is not a trip member.",
      });
    }

    const membersToSplit =
      Array.isArray(splitBetween) && splitBetween.length > 0
        ? [...new Set(splitBetween)]
        : participantIds;

    const invalidMembers = membersToSplit.filter(
      (id) => !participantIds.includes(id)
    );

    if (invalidMembers.length > 0) {
      return res.status(400).json({
        message: "All split members must belong to this trip.",
      });
    }

    const expense = await Expense.create({
      trip: tripId,
      title: title.trim(),
      amount: numericAmount,
      category,
      paidBy,
      splitBetween: membersToSplit,
      date: date || Date.now(),
      notes,
      createdBy: req.userId,
    });

    const populatedExpense = await Expense.findById(expense._id)
      .populate("paidBy", "name email")
      .populate("splitBetween", "name email")
      .populate("createdBy", "name");

    return res.status(201).json({
      message: "Expense added successfully.",
      expense: populatedExpense,
    });
  } catch (error) {
    console.error("Create expense error:", error.message);

    return res.status(500).json({
      message: "Unable to add expense.",
    });
  }
};

// Get all expenses for a trip
const getTripExpenses = async (req, res) => {
  try {
    const { tripId } = req.params;

    const trip = await checkTripMembership(tripId, req.userId);

    if (!trip) {
      return res.status(403).json({
        message: "You are not a member of this trip.",
      });
    }

    const expenses = await Expense.find({ trip: tripId })
      .populate("paidBy", "name email")
      .populate("splitBetween", "name email")
      .populate("createdBy", "name")
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      count: expenses.length,
      expenses,
    });
  } catch (error) {
    console.error("Get expenses error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch trip expenses.",
    });
  }
};

// Delete an expense
const deleteExpense = async (req, res) => {
  try {
    const { tripId, expenseId } = req.params;

    const trip = await checkTripMembership(tripId, req.userId);

    if (!trip) {
      return res.status(403).json({
        message: "You are not a member of this trip.",
      });
    }

    if (trip.status === "completed") {
      return res.status(400).json({
        message: "Expenses cannot be deleted from a completed trip.",
      });
    }

    const expense = await Expense.findOne({
      _id: expenseId,
      trip: tripId,
    });

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found.",
      });
    }

    if (
      expense.createdBy.toString() !== req.userId.toString() &&
      trip.createdBy.toString() !== req.userId.toString()
    ) {
      return res.status(403).json({
        message: "Only the expense creator or trip organizer can delete it.",
      });
    }

    await expense.deleteOne();

    return res.status(200).json({
      message: "Expense deleted successfully.",
      expenseId,
    });
  } catch (error) {
    console.error("Delete expense error:", error.message);

    return res.status(500).json({
      message: "Unable to delete expense.",
    });
  }
};

module.exports = {
  createExpense,
  getTripExpenses,
  deleteExpense,
};
