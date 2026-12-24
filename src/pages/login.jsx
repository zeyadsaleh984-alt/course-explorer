import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import "./Login.css";

function Login({ onAuthSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    typeof location.state?.from === "string"
      ? location.state.from
      : location.state?.from
        ? location.state.from.pathname +
          location.state.from.search +
          location.state.from.hash
        : "/";
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      onAuthSuccess(data.token, data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Welcome Back</h1>

        <p className="login-subtitle">
          Login to continue learning with CourseHub.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="login-field">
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

          <div className="login-field">
            <label>Password</label>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="forgot-password-link">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          <button
            type="button"
            className="guest-button"
            onClick={() => navigate(redirectTo, { replace: true })}
          >
            ← Continue as Guest
          </button>
        </form>

        <p className="login-register">
          Don't have an account?{" "}
          <Link to="/register" state={location.state}>
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
