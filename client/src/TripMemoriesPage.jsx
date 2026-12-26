
import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowLeft, Camera } from "lucide-react";
import Memories from "./Memories";
import "./TripMemoriesPage.css";

function TripMemoriesPage({ tripId, onBack }) {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
            "Unable to load trip memories."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [tripId]);

  if (loading) {
    return (
      <div className="trip-memories-loading">
        Loading your memories...
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="trip-memories-loading">
        <p>{error || "Trip not found."}</p>
        <button onClick={onBack}>Go Back</button>
      </div>
    );
  }

  return (
    <div className="trip-memories-page">
      <header className="trip-memories-header">
        <button
          className="trip-memories-back"
          onClick={onBack}
        >
          <ArrowLeft size={18} />
          Back to Trip Memories
        </button>

        <h2>TripSync.</h2>
      </header>

      <main className="trip-memories-content">
        <div className="trip-memories-heading">
          <div className="trip-memories-heading-icon">
            <Camera size={24} />
          </div>

          <div>
            <p>YOUR ADVENTURE</p>
            <h1>{trip.title}</h1>
            <span>📍 {trip.destination}</span>
          </div>
        </div>

        <Memories trip={trip} />
      </main>
    </div>
  );
}

export default TripMemoriesPage;
