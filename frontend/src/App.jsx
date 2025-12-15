import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";

// Layout Components
import Navbar from "./components/Navbar";
import LeftNavbar from "./components/LeftNavbar";
import Footer from "./components/Footer";

// Pages
import HomePage from "./modes/HomePage";
import ExternalMode from "./modes/ExternalMode";
import NotFound from "./modes/NotFound";
import Guide from "./pages/Guide";   // ✅ ONLY ONE GUIDE IMPORT

import VoiceToVoiceMode from "./modes/VoiceToVoiceMode";
import TextToTextMode from "./modes/TextToTextMode";
import FacePoseDetectionMode from "./modes/FacePoseDetectionMode";
import PdfLoadMode from "./modes/PdfLoadMode";
import SchedulerMode from "./modes/SchedulerMode";
import SiteStreamMode from "./modes/SiteStreamMode";

// Profile & Custom Modes
import Profile from "./pages/Profile";
import CustomModePage from "./modes/CustomModePage";

function App() {
  const location = useLocation();

  const noFooterPaths = ["/external-mode", "/custom-mode"];

  const hideFooter = noFooterPaths.some((path) =>
    location.pathname.startsWith(path)
  );

  return (
    <Routes>
      {/* Full-screen Custom Mode */}
      <Route path="/custom-mode/:modeId" element={<CustomModePage />} />

      {/* Default Layout */}
      <Route
        path="/*"
        element={
          <div className="app-container flex flex-col min-h-screen">
            <Navbar />

            <div className="main-content flex flex-1">
              <LeftNavbar />

              <div className="page-content flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/guide" element={<Guide />} />   {/* ✅ FIXED */}
                  <Route path="/voice-to-voice" element={<VoiceToVoiceMode />} />
                  <Route path="/text-to-text" element={<TextToTextMode />} />
                  <Route path="/pose-detection" element={<FacePoseDetectionMode />} />
                  <Route path="/PDF-extractor" element={<PdfLoadMode />} />
                  <Route path="/scheduler" element={<SchedulerMode />} />
                  <Route path="/sitestream" element={<SiteStreamMode />} />
                  <Route path="/external-mode" element={<ExternalMode />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </div>
            </div>

            {!hideFooter && <Footer />}
          </div>
        }
      />
    </Routes>
  );
}

export default App;
