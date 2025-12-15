import React, { useContext } from "react";
import { ThemeContext } from "./ThemeContext";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import "../styles/navbar.css";

const Navbar = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { user, logout, loginWithGoogle } = useAuth();

  return (
    <nav className={`navbar ${theme}`}>
      <div className="navbar-container">
        
        {/* Left Section - Logo + Links */}
        <div className="navbar-left">
          <Link to="/" className="navbar-logo">
            ModeX
          </Link>

          <Link to="/" className="navbar-link">
            Home
          </Link>

          {user && (
            <>
              <Link to="/profile" className="navbar-link">
                Profile
              </Link>

              {/* ✅ GUIDE ADDED HERE */}
              <Link to="/guide" className="navbar-link">
                Guide
              </Link>
            </>
          )}
        </div>

        {/* Right Section - Theme + Profile/Sign In */}
        <div className="navbar-right">
          
          {/* Theme Toggle */}
          <button onClick={toggleTheme} className="theme-toggle">
            {theme === "light" ? "🌙" : "🔆"}
          </button>

          {user ? (
            <div className="user-section">
              <img
                src={user.photoURL}
                alt="profile"
                className="user-avatar"
              />
              <span className="user-name">{user.displayName}</span>
              <button onClick={logout} className="logout-btn">
                Logout
              </button>
            </div>
          ) : (
            <button onClick={loginWithGoogle} className="signin-btn">
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
