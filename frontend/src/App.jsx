import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Layout Components
import Navbar from './components/Navbar';
import LeftNavbar from './components/LeftNavbar';
import Footer from "./components/Footer";

// Pages (Modes)
import HomePage from './modes/HomePage';
import NotFound from './modes/NotFound';
import VoiceToVoiceMode from './modes/VoiceToVoiceMode';
import TextToTextMode from './modes/TextToTextMode';
import FacePoseDetectionMode from './modes/FacePoseDetectionMode';
import PdfLoadMode from './modes/PdfLoadMode';

import SchedulerMode from './modes/SchedulerMode';

function App() {
  return (
    <div className="app-container">
      {/* Top Navigation Bar */}
      <Navbar />

      {/* Main Content Wrapper */}
      <div className="main-content">
        <LeftNavbar />

        {/* Routes */}
        <div className="page-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/voice-to-voice" element={<VoiceToVoiceMode />} />
            <Route path="/text-to-text" element={<TextToTextMode />} />
            <Route path="/pose-detection" element={<FacePoseDetectionMode />} />
            <Route path="/PDF-extractor" element={<PdfLoadMode />} />

            <Route path="/scheduler" element={<SchedulerMode />} /> 
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>

      {/* Footer Always at Bottom */}
      <Footer />
    </div>
  );
}

export default App;
