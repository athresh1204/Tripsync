
import { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Pencil, Trash2, MapPin, Clock } from "lucide-react";
import toast from "react-hot-toast";
import "./Itinerary.css";

function Itinerary({ trip }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const initialForm = {
    dayNumber: "1",
    date: trip.startDate
      ? new Date(trip.startDate).toISOString().slice(0, 10)
      : "",
    title: "",
    location: "",
    startTime: "",
    endTime: "",
    description: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const token = localStorage.getItem("tripsyncToken");

  const api = `http://localhost:5000/api/itinerary/${trip._id}`;

  const fetchActivities = async () => {
    try {
      const response = await axios.get(api, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setActivities(response.data.activities);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to load itinerary."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [trip._id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        ...formData,
        dayNumber: Number(formData.dayNumber),
      };

      if (editingId) {
        await axios.put(
          `${api}/${editingId}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        toast.success("Activity updated successfully!");
      } else {
        await axios.post(api, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        toast.success("Activity added successfully!");
      }

      await fetchActivities();
      resetForm();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to save activity."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (activity) => {
    setFormData({
      dayNumber: String(activity.dayNumber),
      date: new Date(activity.date).toISOString().slice(0, 10),
      title: activity.title,
      location: activity.location || "",
      startTime: activity.startTime || "",
      endTime: activity.endTime || "",
      description: activity.description || "",
    });

    setEditingId(activity._id);
    setShowForm(true);
  };

  const handleDelete = async (activityId) => {
    if (!window.confirm("Delete this activity?")) return;

    try {
      await axios.delete(`${api}/${activityId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setActivities((previous) =>
        previous.filter((item) => item._id !== activityId)
      );

      toast.success("Activity deleted successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to delete activity."
      );
    }
  };

  const groupedActivities = activities.reduce((groups, activity) => {
    const day = activity.dayNumber;

    if (!groups[day]) groups[day] = [];

    groups[day].push(activity);

    return groups;
  }, {});

  const dayNumbers = Object.keys(groupedActivities)
    .map(Number)
    .sort((a, b) => a - b);

  const isCompleted = trip.status === "completed";

  return (
    <section className="itinerary-section">
      <div className="itinerary-header">
        <div>
          <p className="trip-label">PLAN YOUR JOURNEY</p>
          <h2>Trip Itinerary</h2>
          <p>Organize your activities, one day at a time.</p>
        </div>

        {!isCompleted && (
          <button
            className="add-activity-btn"
            onClick={() => {
              setFormData(initialForm);
              setEditingId(null);
              setShowForm(true);
            }}
          >
            <Plus size={17} />
            Add Activity
          </button>
        )}
      </div>

      {showForm && (
        <div className="itinerary-form-card">
          <h3>
            {editingId ? "Edit Activity" : "Add New Activity"}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="itinerary-form-grid">
              <div className="form-group">
                <label>Activity Name</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Visit the beach"
                  required
                />
              </div>

              <div className="form-group">
                <label>Day Number</label>
                <input
                  type="number"
                  name="dayNumber"
                  min="1"
                  value={formData.dayNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  min={trip.startDate
                    ? new Date(trip.startDate).toISOString().slice(0, 10)
                    : undefined}
                  max={trip.endDate
                    ? new Date(trip.endDate).toISOString().slice(0, 10)
                    : undefined}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Where will you go?"
                />
              </div>

              <div className="form-group">
                <label>Start Time</label>
                <input
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>End Time</label>
                <input
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Add some details..."
                rows="3"
              />
            </div>

            <div className="itinerary-form-actions">
              <button
                type="button"
                className="cancel-trip-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="create-trip-submit"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Save Changes"
                  : "Add Activity"}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="itinerary-empty">Loading itinerary...</p>
      ) : activities.length === 0 ? (
        <div className="itinerary-empty">
          <h3>No activities planned yet</h3>
          <p>Start building your trip by adding your first activity.</p>
        </div>
      ) : (
        <div className="itinerary-days">
          {dayNumbers.map((day) => (
            <div className="itinerary-day" key={day}>
              <div className="itinerary-day-heading">
                <span>DAY {day}</span>
              </div>

              {groupedActivities[day].map((activity) => (
                <div className="activity-card" key={activity._id}>
                  <div className="activity-time">
                    <Clock size={15} />
                    <span>
                      {activity.startTime || "Time not set"}
                      {activity.endTime
                        ? ` – ${activity.endTime}`
                        : ""}
                    </span>
                  </div>

                  <div className="activity-content">
                    <h3>{activity.title}</h3>

                    {activity.location && (
                      <p className="activity-location">
                        <MapPin size={15} />
                        {activity.location}
                      </p>
                    )}

                    <p className="activity-date">
                      {new Date(activity.date).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>

                    {activity.description && (
                      <p className="activity-description">
                        {activity.description}
                      </p>
                    )}
                  </div>

                  {!isCompleted && (
                    <div className="activity-actions">
                      <button
                        onClick={() => handleEdit(activity)}
                        title="Edit activity"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(activity._id)}
                        title="Delete activity"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Itinerary;
