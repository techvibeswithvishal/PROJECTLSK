import React, { useContext } from 'react';
import { ThemeContext } from './ThemeContext';

const Navbar = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="logo">techvibeswithvishal<code style={{ color: 'red' }}>.</code>
 </div>
        <button
          onClick={toggleTheme}
          className="toggle-btn"
          aria-label="Toggle Theme"
        >
          {theme === 'light' ? '🌙' : '🔆'}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
