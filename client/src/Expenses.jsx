
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Trash2,
  Receipt,
  Wallet,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import "./Expenses.css";

function Expenses({ trip }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    category: "Other",
    paidBy: trip.participants[0]?.user?._id || "",
    splitBetween: trip.participants.map((p) => p.user._id),
    date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  const token = localStorage.getItem("tripsyncToken");

  const api = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchExpenses = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/expenses/${trip._id}`,
        api
      );

      setExpenses(response.data.expenses);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load expenses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [trip._id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSplitChange = (userId) => {
    setFormData((previous) => ({
      ...previous,
      splitBetween: previous.splitBetween.includes(userId)
        ? previous.splitBetween.filter((id) => id !== userId)
        : [...previous.splitBetween, userId],
    }));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      amount: "",
      category: "Other",
      paidBy: trip.participants[0]?.user?._id || "",
      splitBetween: trip.participants.map((p) => p.user._id),
      date: new Date().toISOString().slice(0, 10),
      notes: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.splitBetween.length === 0) {
      toast.error("Select at least one member to split the expense.");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.post(
        `http://localhost:5000/api/expenses/${trip._id}`,
        {
          ...formData,
          amount: Number(formData.amount),
        },
        api
      );

      setExpenses((previous) => [
        response.data.expense,
        ...previous,
      ]);

      resetForm();
      setShowForm(false);

      toast.success("Expense added successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to add expense."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (expenseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/expenses/${trip._id}/${expenseId}`,
        api
      );

      setExpenses((previous) =>
        previous.filter((expense) => expense._id !== expenseId)
      );

      toast.success("Expense deleted successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to delete expense."
      );
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const totalExpenses = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  const formatAmount = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  return (
    <section className="expenses-section">
      <div className="expenses-header">
        <div>
          <p className="section-eyebrow">TRIP FINANCES</p>
          <h2>Shared Expenses</h2>
          <p>Keep track of every rupee spent together.</p>
        </div>

        {trip.status !== "completed" && (
          <button
            className="add-expense-btn"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={17} />
            Add Expense
          </button>
        )}
      </div>

      {/* Expense Summary */}
      <div className="expense-summary">
        <div className="expense-summary-card">
          <div className="expense-summary-icon">
            <Wallet size={20} />
          </div>

          <div>
            <span>Total Expenses</span>
            <h3>{formatAmount(totalExpenses)}</h3>
          </div>
        </div>

        <div className="expense-summary-card">
          <div className="expense-summary-icon">
            <Receipt size={20} />
          </div>

          <div>
            <span>Transactions</span>
            <h3>{expenses.length}</h3>
          </div>
        </div>

        <div className="expense-summary-card">
          <div className="expense-summary-icon">
            <Users size={20} />
          </div>

          <div>
            <span>Trip Members</span>
            <h3>{trip.participants.length}</h3>
          </div>
        </div>
      </div>

      {/* Add Expense Form */}
      {showForm && (
        <form
          className="expense-form-card"
          onSubmit={handleSubmit}
        >
          <h3>Add a new expense</h3>

          <div className="expense-form-grid">
            <div className="form-group">
              <label>Expense Title</label>
              <input
                type="text"
                name="title"
                placeholder="e.g. Dinner at restaurant"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                name="amount"
                placeholder="Enter amount"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                {[
                  "Food",
                  "Transport",
                  "Accommodation",
                  "Activities",
                  "Shopping",
                  "Other",
                ].map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Paid By</label>
              <select
                name="paidBy"
                value={formData.paidBy}
                onChange={handleChange}
                required
              >
                {trip.participants.map((participant) => (
                  <option
                    key={participant.user._id}
                    value={participant.user._id}
                  >
                    {participant.user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="expense-split-selection">
            <label>Split Between</label>

            <p>Select the members who share this expense.</p>

            <div className="expense-member-options">
              {trip.participants.map((participant) => {
                const member = participant.user;

                return (
                  <label
                    className="expense-member-option"
                    key={member._id}
                  >
                    <input
                      type="checkbox"
                      checked={formData.splitBetween.includes(
                        member._id
                      )}
                      onChange={() =>
                        handleSplitChange(member._id)
                      }
                    />

                    <span>{member.name}</span>
                  </label>
                );
              })}
            </div>

            {formData.splitBetween.length > 0 && (
              <p className="expense-split-info">
                Each selected member's share:{" "}
                <strong>
                  {formData.amount
                    ? formatAmount(
                        Number(formData.amount) /
                          formData.splitBetween.length
                      )
                    : "₹0"}
                </strong>
              </p>
            )}
          </div>

          <div className="form-group">
            <label>Notes (Optional)</label>
            <textarea
              name="notes"
              rows="2"
              placeholder="Additional details..."
              value={formData.notes}
              onChange={handleChange}
            />
          </div>

          <div className="expense-form-actions">
            <button
              type="button"
              className="cancel-trip-btn"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="create-trip-submit"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Expense"}
            </button>
          </div>
        </form>
      )}

      {/* Expense List */}
      <div className="expense-list">
        <h3>Recent Expenses</h3>

        {loading && (
          <div className="expense-empty">
            Loading expenses...
          </div>
        )}

        {!loading && expenses.length === 0 && (
          <div className="expense-empty">
            <Receipt size={35} />
            <h3>No expenses yet</h3>
            <p>Add your first shared trip expense.</p>
          </div>
        )}

        {!loading &&
          expenses.map((expense) => {
            const share =
              expense.splitBetween?.length > 0
                ? expense.amount / expense.splitBetween.length
                : 0;

            return (
              <div
                className="expense-card"
                key={expense._id}
              >
                <div className="expense-card-icon">
                  <Receipt size={20} />
                </div>

                <div className="expense-card-details">
                  <h4>{expense.title}</h4>

                  <p>
                    {expense.category} · {formatDate(expense.date)}
                  </p>

                  <p>
                    Paid by{" "}
                    <strong>
                      {expense.paidBy?.name || "Unknown"}
                    </strong>
                  </p>

                  <p>
                    Split between {expense.splitBetween?.length || 0}{" "}
                    members · {formatAmount(share)} each
                  </p>

                  {expense.notes && (
                    <p className="expense-notes">
                      {expense.notes}
                    </p>
                  )}
                </div>

                <div className="expense-card-right">
                  <strong>{formatAmount(expense.amount)}</strong>

                  {trip.status !== "completed" && (
                    <button
                      className="delete-expense-btn"
                      onClick={() => handleDelete(expense._id)}
                      title="Delete expense"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </section>
  );
}

export default Expenses;
