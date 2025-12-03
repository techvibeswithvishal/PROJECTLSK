import React from "react";
import { FaInstagram, FaLinkedin, FaYoutube, FaTwitter } from "react-icons/fa";

import "../styles/footer.css";
const Footer = () => {
  return (
    <footer className="footer">
     <p>
  © {new Date().getFullYear()} All rights reserved by{" "}
  <span className="font-semibold">Vishal Singh (@techvibeswithvishal)</span>,{" "}
  <span className="font-semibold">Aditya Raj Singh</span>,{" "}
  <span className="font-semibold">Rudra Pratap Singh</span>
</p>

    

      <div className="flex gap-5 text-xl">
        <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
          <FaInstagram />
        </a>
        <a href="https://www.linkedin.com/in/techvibeswithvishal/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <FaLinkedin />
        </a>
        <a href="https://www.youtube.com/@techvibeswithvishal" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
          <FaYoutube />
        </a>
        <a href="https://x.com/techvbswtvishal" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
          <FaTwitter />
        </a>
      </div>
    </footer>
  );
};

export default Footer;