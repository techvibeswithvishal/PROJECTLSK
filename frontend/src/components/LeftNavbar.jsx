import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaHome, FaStar } from "react-icons/fa";
import RankingButton from "./RankingButton";



const LeftNavbar = () => {
  const [activeItem, setActiveItem] = useState(null);  // hover label
  const [rankingOpen, setRankingOpen] = useState(false); // popup

  const handleHover = (item) => setActiveItem(item);
  const handleMouseLeave = () => setActiveItem(null);

  return (
    <div className="side-navbar right-navbar">

      {/* HOME BUTTON */}
      <Link
        to="/"
        className="nav-link"
        onMouseEnter={() => handleHover("home")}
        onMouseLeave={handleMouseLeave}
      >
        <FaHome />
        {activeItem === "home" && <span className="link-text">Home</span>}
      </Link>

      {/* RANKING BUTTON */}
      <div
        className="nav-link"
        onMouseEnter={() => handleHover("ranking")}
        onMouseLeave={handleMouseLeave}
        onClick={() => setRankingOpen(true)}
      >
        <FaStar />
        {(activeItem === "ranking" || rankingOpen) && (
          <span className="link-text">Ranking</span>
        )}
      </div>

      {/* POPUP */}
      <RankingButton open={rankingOpen} setOpen={setRankingOpen} />

    </div>
  );
};

export default LeftNavbar;
