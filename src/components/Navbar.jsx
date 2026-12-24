import { useState } from "react";
import { NavLink, useNavigate } from "react-router";

function Navbar({ theme, toggleTheme, isLoggedIn, user, handleLogout }) {
  const navigate = useNavigate();

  const [accountOpen, setAccountOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const userName = user?.name || "My Account";
  const initial = userName.charAt(0).toUpperCase();

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <nav className="navbar">
      <div className="logo" onClick={() => navigate("/")}>
        Course<span>Hub</span>
      </div>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <div className={`navbar-content ${menuOpen ? "menu-open" : ""}`}>
        <div className="nav-links">
          <NavLink to="/" onClick={closeMenu}>
            Home
          </NavLink>
          <a href="/#courses" onClick={closeMenu}>
            Courses
          </a>
          <a href="/#offers" onClick={closeMenu}>
            Offers
          </a>
          <NavLink to="/favorites" onClick={closeMenu}>
            Favorites
          </NavLink>
        </div>

        <div className="nav-actions">
          <button className="theme-button" onClick={toggleTheme}>
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>

          {isLoggedIn ? (
            <div className="account-wrapper">
              <button
                className="account-button"
                onClick={() => setAccountOpen(!accountOpen)}
              >
                <span className="account-avatar">
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt="Profile" />
                  ) : (
                    initial
                  )}
                </span>

                <span className="account-name">{userName}</span>
                <span>{accountOpen ? "▲" : "▼"}</span>
              </button>

              {accountOpen && (
                <div className="account-dropdown">
                  <div className="account-info">
                    <strong>{userName}</strong>
                    <span>{user?.email}</span>
                  </div>

                  <button
                    onClick={() => {
                      navigate("/profile");
                      setAccountOpen(false);
                      closeMenu();
                    }}
                  >
                    My Profile
                  </button>

                  <button
                    onClick={() => {
                      handleLogout();
                      setAccountOpen(false);
                      closeMenu();
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                className="nav-button"
                onClick={() => {
                  navigate("/login");
                  closeMenu();
                }}
              >
                Login
              </button>

              <button
                className="nav-button"
                onClick={() => {
                  navigate("/register");
                  closeMenu();
                }}
              >
                Register
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
