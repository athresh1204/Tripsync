
import { useEffect, useState } from "react";
import axios from "axios";
import {
  CheckCircle,
  Clock,
  Plane,
  LayoutDashboard,
  Camera,
  Settings,
  LogOut,
} from "lucide-react";

import "./Dashboard.css";
import CreateTrip from "./CreateTrip";

function Dashboard({
  user,
  onLogout,
  onNavigate,
  currentPath,
}) {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateTrip, setShowCreateTrip] = useState(false);
  const [showJoinTrip, setShowJoinTrip] = useState(false);

  const [inviteCode, setInviteCode] = useState("");
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinMessage, setJoinMessage] = useState("");
  const [joinError, setJoinError] = useState("");

  const activePage = currentPath || "/";

  // Fetch trips
  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const token = localStorage.getItem("tripsyncToken");

        const response = await axios.get(
          "http://localhost:5000/api/trips/my-trips",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setTrips(response.data.trips);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your trips."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  const handleTripCreated = (newTrip) => {
    setTrips((previousTrips) => [
      newTrip,
      ...previousTrips,
    ]);
  };

  // Join a trip
  const handleJoinTrip = async (e) => {
    e.preventDefault();

    setJoinError("");
    setJoinMessage("");

    if (!inviteCode.trim()) {
      setJoinError("Please enter an invite code.");
      return;
    }

    try {
      setJoinLoading(true);

      const token = localStorage.getItem("tripsyncToken");

      const response = await axios.post(
        "http://localhost:5000/api/trips/join",
        {
          inviteCode: inviteCode.trim().toUpperCase(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const joinedTrip = response.data.trip;

      setTrips((previousTrips) => {
        const alreadyExists = previousTrips.some(
          (trip) => trip._id === joinedTrip._id
        );

        return alreadyExists
          ? previousTrips
          : [joinedTrip, ...previousTrips];
      });

      setJoinMessage("Successfully joined the trip!");
      setInviteCode("");
    } catch (err) {
      setJoinError(
        err.response?.data?.message ||
          "Unable to join the trip. Please try again."
      );
    } finally {
      setJoinLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date not set";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const ongoingTrips = trips.filter(
    (trip) => trip.status !== "completed"
  );

  const completedTrips = trips.filter(
    (trip) => trip.status === "completed"
  );

  // Reusable trip cards
  // destination determines which page the card opens
  const renderTripCards = (
    tripList,
    destination = "trip"
  ) => (
    <div className="trips-grid">
      {tripList.map((trip) => {
        const completed = trip.status === "completed";

        return (
          <div
            className="trip-card"
            key={trip._id}
            onClick={() =>
              onNavigate(
                destination === "memories"
                  ? `/memories/${trip._id}`
                  : `/trip/${trip._id}`
              )
            }
            style={{ cursor: "pointer" }}
          >
            <div className="trip-card-icon">
              {completed ? "📸" : "✈️"}
            </div>

            <h3>{trip.title}</h3>

            <p className="trip-destination">
              📍 {trip.destination}
            </p>

            <div className="trip-card-footer">
              <span>{formatDate(trip.startDate)}</span>

              <span
                className={`trip-status ${
                  completed
                    ? "completed-status"
                    : "ongoing-status"
                }`}
              >
                {completed ? (
                  <>
                    <CheckCircle size={13} />
                    Completed
                  </>
                ) : (
                  <>
                    <Clock size={13} />
                    {trip.status === "active"
                      ? "Active"
                      : "Planning"}
                  </>
                )}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );

  // Sidebar
  const renderSidebar = () => (
    <aside className="dashboard-sidebar">
      <h2 className="dashboard-logo">TripSync.</h2>

      <p className="sidebar-label">MENU</p>

      <div
        className={`sidebar-link ${
          activePage === "/" ? "active" : ""
        }`}
        onClick={() => onNavigate("/")}
      >
        <LayoutDashboard size={18} />
        <span>Dashboard</span>
      </div>

      <div
        className={`sidebar-link ${
          activePage === "/my-trips" ? "active" : ""
        }`}
        onClick={() => onNavigate("/my-trips")}
      >
        <Plane size={18} />
        <span>My Trips</span>
      </div>

      <div
        className={`sidebar-link ${
          activePage === "/memories" ? "active" : ""
        }`}
        onClick={() => onNavigate("/memories")}
      >
        <Camera size={18} />
        <span>Trip Memories</span>
      </div>

      <div
        className={`sidebar-link ${
          activePage === "/settings" ? "active" : ""
        }`}
        onClick={() => onNavigate("/settings")}
      >
        <Settings size={18} />
        <span>Settings</span>
      </div>

      <div className="sidebar-bottom">
        <button
          className="sidebar-logout"
          onClick={onLogout}
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  );

  // Top bar
  const renderTopbar = () => (
    <div className="dashboard-topbar">
      <p>YOUR TRAVEL SPACE</p>

      <div className="dashboard-user">
        <div className="user-avatar">
          {user?.name?.charAt(0).toUpperCase()}
        </div>

        <span>{user?.name}</span>
      </div>
    </div>
  );

  // Loading and error messages
  const renderTripLoading = () => {
    if (loading) {
      return (
        <div className="empty-trips">
          Loading your trips...
        </div>
      );
    }

    if (error) {
      return (
        <div className="empty-trips">
          <h3>Something went wrong</h3>
          <p>{error}</p>
        </div>
      );
    }

    return null;
  };

  // Dashboard page
  const renderDashboard = () => (
    <>
      <section className="dashboard-welcome">
        <h1>
          Welcome back, {user?.name?.split(" ")[0]}!
        </h1>

        <p>
          Every journey begins with a plan.
          Where are we going next?
        </p>
      </section>

      <section className="create-trip-banner">
        <div>
          <h2>Your next adventure awaits.</h2>

          <p>
            Bring your friends together, plan your journey
            and create memories worth keeping.
          </p>
        </div>

        <div className="trip-action-buttons">
          <button
            className="create-trip-btn"
            onClick={() => setShowCreateTrip(true)}
          >
            + Create New Trip
          </button>

          <button
            className="join-trip-btn"
            onClick={() => {
              setShowJoinTrip(true);
              setJoinError("");
              setJoinMessage("");
            }}
          >
            + Join a Trip
          </button>
        </div>
      </section>

      {renderMyTrips()}
    </>
  );

  // My Trips page
  const renderMyTrips = () => (
    <section className="trips-section">
      <div className="trips-section-header">
        <h2>My Trips</h2>

        <span className="trip-count">
          {trips.length}{" "}
          {trips.length === 1 ? "trip" : "trips"}
        </span>
      </div>

      {renderTripLoading()}

      {!loading && !error && trips.length === 0 && (
        <div className="empty-trips">
          <h3>No trips yet!</h3>
          <p>
            Create a new trip or join your friends
            using an invite code.
          </p>
        </div>
      )}

      {!loading && !error && trips.length > 0 && (
        <>
          <div className="trip-category-section">
            <div className="trip-category-header">
              <h3>
                <Plane size={18} />
                Ongoing Trips
              </h3>

              <span>{ongoingTrips.length}</span>
            </div>

            {ongoingTrips.length > 0 ? (
              renderTripCards(ongoingTrips)
            ) : (
              <div className="empty-trips">
                No ongoing trips.
              </div>
            )}
          </div>

          <div className="trip-category-section completed-trips-section">
            <div className="trip-category-header">
              <h3>
                <CheckCircle size={18} />
                Completed Trips
              </h3>

              <span>{completedTrips.length}</span>
            </div>

            {completedTrips.length > 0 ? (
              renderTripCards(completedTrips)
            ) : (
              <div className="empty-trips">
                Your completed trips will appear here.
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );

  // Trip Memories page
  const renderMemories = () => (
    <section className="trips-section">
      <div className="trips-section-header">
        <h2>Trip Memories</h2>

        <span className="trip-count">
          {trips.length} trips
        </span>
      </div>

      <p>
        Choose a trip to explore its shared photos and memories.
      </p>

      {renderTripLoading()}

      {!loading && !error && trips.length === 0 && (
        <div className="empty-trips">
          <h3>No trip memories yet!</h3>
          <p>
            Your trip photos will appear here once you create
            or join a trip.
          </p>
        </div>
      )}

      {!loading && !error && trips.length > 0 && (
        renderTripCards(trips, "memories")
      )}
    </section>
  );

  // Settings page
  const renderSettings = () => (
    <section className="settings-page">
      <div className="settings-heading">
        <p className="sidebar-label">ACCOUNT</p>
        <h1>Settings</h1>
        <p>Manage your TripSync account information.</p>
      </div>

      <div className="settings-profile-card">
        <div className="settings-profile-header">
          <div className="settings-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2>{user?.name}</h2>
            <p>{user?.email}</p>
            <span className="settings-member-badge">
              TripSync Member
            </span>
          </div>
        </div>

        <div className="settings-divider"></div>

        <h3>Personal Information</h3>

        <div className="settings-details-grid">
          <div className="settings-detail">
            <span>FULL NAME</span>
            <strong>{user?.name || "Not available"}</strong>
          </div>

          <div className="settings-detail">
            <span>EMAIL ADDRESS</span>
            <strong>{user?.email || "Not available"}</strong>
          </div>
        </div>
      </div>

      <div className="settings-stats">
        <div className="settings-stat-card">
          <span>Total Trips</span>
          <h2>{trips.length}</h2>
          <p>Adventures planned</p>
        </div>

        <div className="settings-stat-card">
          <span>Completed Trips</span>
          <h2>{completedTrips.length}</h2>
          <p>Memories created</p>
        </div>

        <div className="settings-stat-card">
          <span>Ongoing Trips</span>
          <h2>{ongoingTrips.length}</h2>
          <p>Adventures ahead</p>
        </div>
      </div>

      <div className="settings-logout-card">
        <div>
          <h3>Sign out</h3>
          <p>Log out of your TripSync account on this device.</p>
        </div>

        <button
          className="settings-logout-btn"
          onClick={onLogout}
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </section>
  );

  return (
    <div className="dashboard-container">
      {renderSidebar()}

      <main className="dashboard-main">
        {renderTopbar()}

        {activePage === "/" && renderDashboard()}

        {activePage === "/my-trips" && renderMyTrips()}

        {activePage === "/memories" && renderMemories()}

        {activePage === "/settings" && renderSettings()}
      </main>

      {/* Create Trip Popup */}
      {showCreateTrip && (
        <CreateTrip
          onClose={() => setShowCreateTrip(false)}
          onTripCreated={handleTripCreated}
        />
      )}

      {/* Join Trip Popup */}
      {showJoinTrip && (
        <div className="create-trip-overlay">
          <div className="create-trip-modal join-trip-modal">
            <div className="create-trip-header">
              <div>
                <h2>Join a Trip</h2>
                <p>
                  Enter the invite code shared by your friend.
                </p>
              </div>

              <button
                type="button"
                className="close-modal-btn"
                onClick={() => {
                  setShowJoinTrip(false);
                  setJoinError("");
                  setJoinMessage("");
                  setInviteCode("");
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleJoinTrip}>
              <div className="form-group">
                <label>Trip Invite Code</label>

                <input
                  type="text"
                  placeholder="e.g. 0EA26C81"
                  value={inviteCode}
                  onChange={(e) =>
                    setInviteCode(e.target.value.toUpperCase())
                  }
                  maxLength={8}
                  required
                />
              </div>

              {joinError && (
                <p className="form-error">{joinError}</p>
              )}

              {joinMessage && (
                <p className="join-success-message">
                  {joinMessage}
                </p>
              )}

              <div className="create-trip-actions">
                <button
                  type="button"
                  className="cancel-trip-btn"
                  onClick={() => {
                    setShowJoinTrip(false);
                    setJoinError("");
                    setJoinMessage("");
                    setInviteCode("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="create-trip-submit"
                  disabled={joinLoading}
                >
                  {joinLoading ? "Joining..." : "Join Trip"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
