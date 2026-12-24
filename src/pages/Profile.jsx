import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import "../App.css";
import "./Profile.css";

function Profile({
  user,
  theme,
  toggleTheme,
  isLoggedIn,
  handleLogout,
  onUserUpdate,
}) {
  const [name, setName] = useState(user?.name || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [preview, setPreview] = useState(user?.avatar_url || "");

  useEffect(() => {
    if (selectedFile) {
      const imageUrl = URL.createObjectURL(selectedFile);
      setPreview(imageUrl);

      return () => URL.revokeObjectURL(imageUrl);
    }

    setPreview(removeAvatar ? "" : user?.avatar_url || "");
  }, [selectedFile, removeAvatar, user?.avatar_url]);

  if (!user) {
    return (
      <div className="app">
        <h2>Loading account...</h2>
      </div>
    );
  }

  const userName = user.name || "User";
  const userEmail = user.email || "Email not available";
  const initial = (name || userName).charAt(0).toUpperCase();

  function handleImageChange(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please choose a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setMessage("");
    setRemoveAvatar(false);
    setSelectedFile(file);
  }

  function handleRemoveAvatar() {
    setSelectedFile(null);
    setRemoveAvatar(true);
    setError("");
    setMessage("");
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login again.");
      return;
    }

    const formData = new FormData();

    formData.append("name", name.trim());
    formData.append("removeAvatar", String(removeAvatar));

    if (selectedFile) {
      formData.append("avatar", selectedFile);
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("http://localhost:3000/api/auth/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      onUserUpdate(data.user);

      setSelectedFile(null);
      setRemoveAvatar(false);
      setName(data.user.name);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app">
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        isLoggedIn={isLoggedIn}
        user={user}
        handleLogout={handleLogout}
      />

      <section className="profile-section">
        <div className="profile-card">
          <form onSubmit={handleSave}>
            <div className="profile-avatar">
              {preview ? (
                <img
                  src={preview}
                  alt="Profile"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "50%",
                  }}
                />
              ) : (
                initial
              )}
            </div>

            <h1>My Account</h1>

            <p className="profile-subtitle">Manage your CourseHub account.</p>

            <div>
              <label htmlFor="avatar">Profile Picture</label>

              <input
                id="avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              {(preview || selectedFile || user.avatar_url) && (
                <button type="button" onClick={handleRemoveAvatar}>
                  Remove Picture
                </button>
              )}
            </div>

            <div className="profile-details">
              <div className="profile-detail">
                <label htmlFor="profile-name">Full Name</label>

                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>

              <div className="profile-detail">
                <span>Email Address</span>
                <strong>{userEmail}</strong>
              </div>

              <div className="profile-detail">
                <span>Account ID</span>
                <strong>#{user.id}</strong>
              </div>

              <div className="profile-detail">
                <span>Account Status</span>
                <strong className="profile-status">Active</strong>
              </div>
            </div>

            {error && <p style={{ color: "red" }}>{error}</p>}
            {message && <p style={{ color: "green" }}>{message}</p>}

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>

          <button className="profile-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </section>
    </div>
  );
}

export default Profile;
