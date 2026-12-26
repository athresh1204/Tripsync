
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ImagePlus,
  MapPin,
  Heart,
  Trash2,
  Upload,
  X,
  Images,
} from "lucide-react";
import toast from "react-hot-toast";
import "./Memories.css";

const API_URL = "http://localhost:5000/api/memories";

function Memories({ trip }) {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    photo: null,
    caption: "",
    location: "",
    takenAt: "",
  });

  const [preview, setPreview] = useState("");

  const token = localStorage.getItem("tripsyncToken");

  const currentUser = JSON.parse(
    localStorage.getItem("tripsyncUser") || "{}"
  );

  const currentUserId = String(
    currentUser.id || currentUser._id || ""
  );

  const organizerId = String(
    trip.createdBy?._id || trip.createdBy || ""
  );

  const isCompleted = trip.status === "completed";

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch trip memories
  const fetchMemories = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/${trip._id}`,
        { headers }
      );

      setMemories(response.data.memories || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to load trip memories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, [trip._id]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Select photo and show preview
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo size must be below 5 MB.");
      e.target.value = "";
      return;
    }

    setPreview(URL.createObjectURL(file));

    setFormData((previous) => ({
      ...previous,
      photo: file,
    }));
  };

  // Upload a new memory
  const handleUpload = async (e) => {
    e.preventDefault();

    if (isCompleted) {
      toast.error("Cannot upload photos to a completed trip.");
      return;
    }

    if (!formData.photo) {
      toast.error("Please select a photo.");
      return;
    }

    const data = new FormData();

    data.append("photo", formData.photo);
    data.append("caption", formData.caption);
    data.append("location", formData.location);

    if (formData.takenAt) {
      data.append("takenAt", formData.takenAt);
    }

    try {
      setUploading(true);

      const response = await axios.post(
        `${API_URL}/${trip._id}`,
        data,
        { headers }
      );

      setMemories((previous) => [
        response.data.memory,
        ...previous,
      ]);

      closeForm();

      toast.success("Memory uploaded successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to upload photo."
      );
    } finally {
      setUploading(false);
    }
  };

  // Like or unlike a memory
  const handleLike = async (memoryId) => {
    try {
      const response = await axios.put(
        `${API_URL}/${trip._id}/${memoryId}/like`,
        {},
        { headers }
      );

      setMemories((previous) =>
        previous.map((memory) =>
          memory._id === memoryId
            ? {
                ...memory,
                likes: response.data.likes,
              }
            : memory
        )
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to update like."
      );
    }
  };

  // Delete a memory
  const handleDelete = async (memoryId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this memory?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/${trip._id}/${memoryId}`,
        { headers }
      );

      setMemories((previous) =>
        previous.filter((memory) => memory._id !== memoryId)
      );

      toast.success("Memory deleted successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to delete memory."
      );
    }
  };

  // Close form and clear preview
  const closeForm = () => {
    setShowForm(false);

    setFormData({
      photo: null,
      caption: "",
      location: "",
      takenAt: "",
    });

    setPreview("");
  };

  // Clean up preview URL when component unmounts
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  return (
    <section className="memories-section">
      <div className="memories-header">
        <div>
          <div className="memories-title">
            <Images size={22} />
            <h2>Trip Memories</h2>
          </div>

          <p>
            Capture and share the moments that make this trip special.
          </p>
        </div>

        {!isCompleted && (
          <button
            className="add-memory-btn"
            onClick={() => setShowForm(true)}
            type="button"
          >
            <ImagePlus size={17} />
            Share a Memory
          </button>
        )}
      </div>

      {isCompleted && (
        <p className="memories-completed-message">
          This trip is completed. Your shared memories are still available
          to view and like.
        </p>
      )}

      {/* Upload Form */}
      {showForm && !isCompleted && (
        <div className="memory-form-card">
          <div className="memory-form-header">
            <h3>Share a new memory</h3>

            <button
              type="button"
              className="memory-close-btn"
              onClick={closeForm}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleUpload}>
            <label className="memory-upload-area">
              {preview ? (
                <img
                  src={preview}
                  alt="Selected memory preview"
                  className="memory-preview"
                />
              ) : (
                <div className="memory-upload-placeholder">
                  <Upload size={30} />
                  <strong>Choose a photo</strong>
                  <span>JPG, PNG or WEBP · Maximum 5 MB</span>
                </div>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                hidden
              />
            </label>

            <div className="memory-form-fields">
              <div className="form-group">
                <label>Caption</label>
                <textarea
                  name="caption"
                  placeholder="Write something about this moment..."
                  value={formData.caption}
                  onChange={handleChange}
                  maxLength="300"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  placeholder="e.g. Baga Beach, Goa"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Date of memory</label>
                <input
                  type="date"
                  name="takenAt"
                  value={formData.takenAt}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="memory-form-actions">
              <button
                type="button"
                className="memory-cancel-btn"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="memory-submit-btn"
                disabled={uploading}
              >
                {uploading ? "Uploading..." : "Upload Memory"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Gallery */}
      {loading ? (
        <div className="memories-loading">
          Loading memories...
        </div>
      ) : memories.length === 0 ? (
        <div className="memories-empty">
          <Images size={45} />
          <h3>No memories yet</h3>
          <p>
            {isCompleted
              ? "No photos were shared during this trip."
              : "Be the first to share a photo from this adventure!"}
          </p>
        </div>
      ) : (
        <div className="memories-grid">
          {memories.map((memory) => {
            const liked = memory.likes?.some(
              (person) =>
                String(person._id || person) === currentUserId
            );

            const uploaderId = String(
              memory.uploadedBy?._id || memory.uploadedBy
            );

            const canDelete =
              uploaderId === currentUserId ||
              organizerId === currentUserId;

            return (
              <article
                className="memory-card"
                key={memory._id}
              >
                <div className="memory-image-wrapper">
                  <img
                    src={memory.imageUrl}
                    alt={memory.caption || "Trip memory"}
                    className="memory-image"
                  />

                  {canDelete && (
                    <button
                      type="button"
                      className="memory-delete-btn"
                      onClick={() => handleDelete(memory._id)}
                      title="Delete memory"
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>

                <div className="memory-card-content">
                  <div className="memory-uploader">
                    <span className="memory-uploader-avatar">
                      {memory.uploadedBy?.name
                        ?.charAt(0)
                        .toUpperCase() || "U"}
                    </span>

                    <div>
                      <strong>
                        {memory.uploadedBy?.name || "Trip member"}
                      </strong>

                      <span>
                        {new Date(memory.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </span>
                    </div>
                  </div>

                  {memory.caption && (
                    <p className="memory-caption">
                      {memory.caption}
                    </p>
                  )}

                  {memory.location && (
                    <div className="memory-location">
                      <MapPin size={14} />
                      {memory.location}
                    </div>
                  )}

                  <div className="memory-card-footer">
                    <button
                      type="button"
                      className={`memory-like-btn ${
                        liked ? "liked" : ""
                      }`}
                      onClick={() => handleLike(memory._id)}
                    >
                      <Heart
                        size={17}
                        fill={liked ? "currentColor" : "none"}
                      />

                      {memory.likes?.length || 0}
                    </button>

                    {memory.takenAt && (
                      <span className="memory-taken-date">
                        Taken on{" "}
                        {new Date(memory.takenAt).toLocaleDateString(
                          "en-IN"
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Memories;
