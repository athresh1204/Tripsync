
import { useState } from "react";
import axios from "axios";

function CreateTrip({ onClose, onTripCreated }) {
  const [formData, setFormData] = useState({
    title: "",
    destination: "",
    description: "",
    startDate: "",
    endDate: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      formData.startDate &&
      formData.endDate &&
      formData.endDate < formData.startDate
    ) {
      setError("End date cannot be before start date.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("tripsyncToken");

      const response = await axios.post(
        "http://localhost:5000/api/trips",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      onTripCreated(response.data.trip);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create trip. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-trip-overlay">
      <div className="create-trip-modal">

        <div className="create-trip-header">
          <div>
            <h2>Plan a new adventure</h2>
            <p>Let's make your next journey memorable.</p>
          </div>

          <button
            type="button"
            className="close-modal-btn"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Trip Name</label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Goa Getaway"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Destination</label>
            <input
              type="text"
              name="destination"
              placeholder="e.g. Goa, India"
              value={formData.destination}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Tell us a little about this trip..."
              value={formData.description}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="date-inputs">
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
              />
            </div>
          </div>

          {error && (
            <p className="form-error">{error}</p>
          )}

          <div className="create-trip-actions">
            <button
              type="button"
              className="cancel-trip-btn"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="create-trip-submit"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Trip"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default CreateTrip;
