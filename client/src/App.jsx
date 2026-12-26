
import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";
import Dashboard from "./Dashboard";
import TripDetails from "./TripDetails";
import TripMemoriesPage from "./TripMemoriesPage";

const API_URL = "http://localhost:5000/api/auth";

function App() {
  const [isRegister, setIsRegister] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("tripsyncUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [currentPath, setCurrentPath] = useState(
    window.location.pathname
  );

  // Handle browser back and forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // Navigate between pages
  const navigate = (path) => {
    window.history.pushState({}, "", path);
    setCurrentPath(path);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "/register" : "/login";

      const response = await axios.post(
        `${API_URL}${endpoint}`,
        formData
      );

      localStorage.setItem("tripsyncToken", response.data.token);

      localStorage.setItem(
        "tripsyncUser",
        JSON.stringify(response.data.user)
      );

      setUser(response.data.user);
      setFormData({
        name: "",
        email: "",
        password: "",
      });

      navigate("/");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("tripsyncToken");
    localStorage.removeItem("tripsyncUser");

    setUser(null);
    setMessage("");
    navigate("/");
  };

  // Show login page if user is not logged in
  if (!user) {
    return (
      <div className="app-container">
        <header className="navbar">
          <h2>TripSync</h2>
          <span>Travel together. Plan better.</span>
        </header>

        <main className="auth-section">
          <div className="auth-card">
            <div className="auth-heading">
              <h1>
                {isRegister ? "Create an account" : "Welcome back!"}
              </h1>

              <p>
                {isRegister
                  ? "Join TripSync and start planning together."
                  : "Log in to continue your journey."}
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {isRegister && (
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength="6"
                  required
                />
              </div>

              {message && (
                <p className="message">{message}</p>
              )}

              <button
                type="submit"
                className="submit-btn"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isRegister
                  ? "Create Account"
                  : "Login"}
              </button>
            </form>

            <div className="auth-switch">
              {isRegister
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setMessage("");

                  setFormData({
                    name: "",
                    email: "",
                    password: "",
                  });
                }}
              >
                {isRegister ? "Login" : "Sign Up"}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Show selected trip details page
  const tripMatch = currentPath.match(/^\/trip\/([a-fA-F0-9]{24})$/);

  if (tripMatch) {
    return (
      <TripDetails
        tripId={tripMatch[1]}
        onBack={() => navigate("/")}
      />
    );
  }
  const memoriesMatch = currentPath.match(
    /^\/memories\/([a-fA-F0-9]{24})$/
  );

  if (memoriesMatch) {
    return (
      <TripMemoriesPage
        tripId={memoriesMatch[1]}
        onBack={() => navigate("/memories")}
      />
    );
  }

  // Show dashboard after login
  return (
    <Dashboard
      user={user}
      onLogout={handleLogout}
      onNavigate={navigate}
      currentPath={currentPath}
    />
  );
}

export default App;
