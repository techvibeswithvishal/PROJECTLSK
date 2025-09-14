import React from "react";
import { Routes, Route } from "react-router-dom";

// Layout Components
import Navbar from "./components/Navbar";
import LeftNavbar from "./components/LeftNavbar";
import Footer from "./components/Footer";

// Pages (Modes)
import HomePage from "./modes/HomePage";
import NotFound from "./modes/NotFound";
import VoiceToVoiceMode from "./modes/VoiceToVoiceMode";
import TextToTextMode from "./modes/TextToTextMode";
import FacePoseDetectionMode from "./modes/FacePoseDetectionMode";
import PdfLoadMode from "./modes/PdfLoadMode";
import SchedulerMode from "./modes/SchedulerMode";

// Profile & Custom Modes
import Profile from "./pages/Profile";
import CustomModePage from "./modes/CustomModePage";

function App() {
  return (
    <Routes>
      {/* Full-screen Custom Mode */}
      <Route path="/custom-mode/:modeId" element={<CustomModePage />} />

      {/* Default Layout Wrapper */}
      <Route
        path="/*"
        element={
          <div className="app-container flex flex-col min-h-screen">
            <Navbar />

            <div className="main-content flex flex-1">
              <LeftNavbar />

              <div className="page-content flex-1">
                <Routes>
                  {/* Home and built-in modes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/voice-to-voice" element={<VoiceToVoiceMode />} />
                  <Route path="/text-to-text" element={<TextToTextMode />} />
                  <Route path="/pose-detection" element={<FacePoseDetectionMode />} />
                  <Route path="/PDF-extractor" element={<PdfLoadMode />} />
                  <Route path="/scheduler" element={<SchedulerMode />} />

                  {/* Profile */}
                  <Route path="/profile" element={<Profile />} />

                  {/* 404 */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </div>
            </div>

            <Footer />
          </div>
        }
      />
    </Routes>
  );
}

export default App;
