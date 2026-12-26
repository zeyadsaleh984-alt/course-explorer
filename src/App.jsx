import { useState, useEffect } from "react";
import {
  Routes,
  Route,
  useNavigate,
  useLocation,
  Navigate,
} from "react-router";

import Home from "./pages/Home";
import CourseDetails from "./pages/CourseDetails";
import Favorites from "./pages/Favorites";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Login from "./pages/login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import ProtectedRoute from "./components/ProtectedRoute";
import { apiUrl } from "./api";
import { Analytics } from "@vercel/analytics/react";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [token, setToken] = useState(() => localStorage.getItem("token") || "");

  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(false);

  const isLoggedIn = Boolean(token);

  const [favorites, setFavorites] = useState([]);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark",
  );

  function handleAuthSuccess(newToken, newUser) {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);
  }

  function handleUserUpdate(updatedUser) {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);
    setFavorites([]);

    navigate("/");
  }

  // Fetch User Account
  useEffect(() => {
    async function fetchUser() {
      if (!token) {
        setUser(null);
        return;
      }

      setUserLoading(true);

      try {
        const response = await fetch(apiUrl("/auth/me"), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            handleLogout();
          }

          throw new Error("Failed to load account information");
        }

        const data = await response.json();
        setUser(data);
      } catch (err) {
        console.error(err);
      } finally {
        setUserLoading(false);
      }
    }

    fetchUser();
  }, [token]);

  // Fetch Courses
  useEffect(() => {
    async function fetchCourses() {
      try {
        const response = await fetch(apiUrl("/courses?limit=50"));

        if (!response.ok) {
          throw new Error("Failed to fetch courses");
        }

        const data = await response.json();
        setCourses(data.courses);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchCourses();
  }, []);

  // Fetch Favorites
  useEffect(() => {
    async function fetchFavorites() {
      if (!token) {
        setFavorites([]);
        return;
      }

      try {
        const response = await fetch(apiUrl("/favorites"), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch favorites");
        }

        const data = await response.json();
        setFavorites(data.map((course) => course.id));
      } catch (err) {
        console.error(err);
      }
    }

    fetchFavorites();
  }, [token]);

  // Theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((prevTheme) => (prevTheme === "dark" ? "light" : "dark"));
  }

  // Toggle Favorite
  async function toggleFavorite(courseId) {
    if (!token) {
      navigate("/login", {
        state: {
          from: location.pathname + location.search,
        },
      });

      return;
    }

    const isFavorite = favorites.includes(courseId);

    try {
      const response = await fetch(apiUrl(`/favorites/${courseId}`), {
        method: isFavorite ? "DELETE" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to update favorite");
      }

      setFavorites((prevFavorites) => {
        if (isFavorite) {
          return prevFavorites.filter((id) => id !== courseId);
        }

        return [...prevFavorites, courseId];
      });
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  }

  if (loading) {
    return <h2>Loading courses...</h2>;
  }

  if (error) {
    return <h2>Error: {error}</h2>;
  }

  return (
    <>
      <Routes>
        {/* Home */}
        <Route
          path="/"
          element={
            <Home
              courses={courses}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
              theme={theme}
              toggleTheme={toggleTheme}
              isLoggedIn={isLoggedIn}
              handleLogout={handleLogout}
              user={user}
              userLoading={userLoading}
            />
          }
        />

        {/* Course Details */}
        <Route
          path="/courses/:id"
          element={
            <CourseDetails
              courses={courses}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
            />
          }
        />

        {/* Login */}
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/" replace />
            ) : (
              <Login onAuthSuccess={handleAuthSuccess} />
            )
          }
        />

        {/* Register */}
        <Route
          path="/register"
          element={
            isLoggedIn ? (
              <Navigate to="/" replace />
            ) : (
              <Register onAuthSuccess={handleAuthSuccess} />
            )
          }
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Profile
                user={user}
                theme={theme}
                toggleTheme={toggleTheme}
                isLoggedIn={isLoggedIn}
                handleLogout={handleLogout}
                onUserUpdate={handleUserUpdate}
              />
            </ProtectedRoute>
          }
        />

        {/* Forgot Password */}
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Reset Password */}
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Favorites */}
        <Route
          path="/favorites"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Favorites
                courses={courses}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                theme={theme}
                toggleTheme={toggleTheme}
                isLoggedIn={isLoggedIn}
                handleLogout={handleLogout}
                user={user}
                userLoading={userLoading}
              />
            </ProtectedRoute>
          }
        />
      </Routes>

      <Analytics />
    </>
  );
}

export default App;
