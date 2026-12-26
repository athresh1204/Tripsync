
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Trash2,
  Copy,
  Check,
  CheckCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import Itinerary from "./Itinerary";
import Expenses from "./Expenses";
import Memories from "./Memories";
import "./TripDetails.css";

function TripDetails({ tripId, onBack }) {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [completing, setCompleting] = useState(false);

  const currentUser = JSON.parse(
    localStorage.getItem("tripsyncUser") || "null"
  );

  const isOrganizer =
    trip?.createdBy?._id === currentUser?.id ||
    trip?.createdBy === currentUser?.id;

  const isCompleted = trip?.status === "completed";

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const token = localStorage.getItem("tripsyncToken");

        const response = await axios.get(
          `http://localhost:5000/api/trips/${tripId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setTrip(response.data.trip);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load trip details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [tripId]);

  const handleRemoveParticipant = async (userId, userName) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${userName} from this trip?`
    );

    if (!confirmed) return;

    try {
      setRemovingId(userId);

      const token = localStorage.getItem("tripsyncToken");

      const response = await axios.delete(
        `http://localhost:5000/api/trips/${tripId}/participants/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTrip(response.data.trip);
      toast.success(`${userName} removed from the trip.`);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to remove participant."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const handleCompleteTrip = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to complete this trip? You will no longer be able to edit its itinerary, expenses or participants."
    );

    if (!confirmed) return;

    try {
      setCompleting(true);

      const token = localStorage.getItem("tripsyncToken");

      const response = await axios.put(
        `http://localhost:5000/api/trips/${tripId}/complete`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTrip(response.data.trip);
      toast.success("Trip marked as completed!");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to complete trip."
      );
    } finally {
      setCompleting(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(trip.inviteCode);
      setCopied(true);
      toast.success("Invite code copied!");

      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy invite code.");
    }
  };

  if (loading) {
    return (
      <div className="trip-details-loading">
        Loading trip details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="trip-details-loading">
        <p>{error}</p>
        <button onClick={onBack}>Go Back</button>
      </div>
    );
  }

  if (!trip) return null;

  return (
    <div className="trip-details-page">
      <header className="trip-details-header">
        <button className="back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>

        <h2>TripSync.</h2>
      </header>

      <main className="trip-details-content">
        {/* Trip Overview */}
        <section className="trip-overview">
          <p className="trip-label">YOUR ADVENTURE</p>

          <h1>{trip.title}</h1>

          <p className="trip-location">
            📍 {trip.destination}
          </p>

          {trip.description && (
            <p className="trip-description">
              {trip.description}
            </p>
          )}

          <div className="trip-info">
            <div>
              <span>START DATE</span>
              <strong>
                {trip.startDate
                  ? new Date(trip.startDate).toLocaleDateString("en-IN")
                  : "Not set"}
              </strong>
            </div>

            <div>
              <span>END DATE</span>
              <strong>
                {trip.endDate
                  ? new Date(trip.endDate).toLocaleDateString("en-IN")
                  : "Not set"}
              </strong>
            </div>

            <div>
              <span>STATUS</span>
              <strong>
                {trip.status}
              </strong>
            </div>
          </div>

          {isOrganizer && !isCompleted && (
            <button
              className="complete-trip-btn"
              onClick={handleCompleteTrip}
              disabled={completing}
            >
              <CheckCircle size={17} />
              {completing ? "Completing..." : "Complete Trip"}
            </button>
          )}

          {isCompleted && (
            <p className="trip-completed-message">
              <CheckCircle size={17} />
              This trip has been completed.
            </p>
          )}
        </section>

        {/* Trip Members */}
        <section className="trip-members-section">
          <h2>
            Trip Members ({trip.participants?.length || 0})
          </h2>

          <div className="trip-members-list">
            {trip.participants?.map((participant) => {
              const member = participant.user;
              const isCurrentUser = member._id === currentUser?.id;

              return (
                <div
                  className="trip-member"
                  key={member._id}
                >
                  <div className="member-avatar">
                    {member.name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="member-info">
                    <strong>
                      {member.name}
                      {isCurrentUser && " (You)"}
                    </strong>

                    <p>
                      {participant.role === "organizer"
                        ? "Trip Organizer"
                        : "Member"}
                    </p>
                  </div>

                  {isOrganizer &&
                    !isCompleted &&
                    participant.role !== "organizer" && (
                      <button
                        className="remove-member-btn"
                        onClick={() =>
                          handleRemoveParticipant(
                            member._id,
                            member.name
                          )
                        }
                        disabled={removingId === member._id}
                        title="Remove participant"
                      >
                        <Trash2 size={16} />
                        {removingId === member._id
                          ? "Removing..."
                          : "Remove"}
                      </button>
                    )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Day-wise Itinerary */}
        <Itinerary trip={trip} />

        {/* Shared Expenses */}
        <Expenses trip={trip} />

        {/* Shared Trip Memories */}
        <Memories trip={trip} />

        {/* Invite Friends */}
        {!isCompleted && (
          <section className="trip-invite-section">
            <h2>Invite Friends</h2>

            <p>
              Share this code with friends so they can join your trip.
            </p>

            <div className="invite-code">
              <strong>{trip.inviteCode}</strong>

              <button onClick={handleCopyCode}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Copied" : "Copy Code"}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default TripDetails;
