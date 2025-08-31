// src/modes/SchedulerMode.jsx
import React from "react";

// Import CSS for Scheduler
import "../components/SchedulerMode/scheduler.css";

import SuggestionsPanel from "../components/SchedulerMode/SuggestionsPanel";
import LifeInWeeks from "../components/SchedulerMode/LifeInWeeks";
import Diary from "../components/SchedulerMode/Diary";
import SchedulerCalendar from "../components/SchedulerMode/SchedulerCalendar";
import Scheduler from "../components/SchedulerMode/Scheduler"; // moved down

const SchedulerMode = () => {
  const tasks = [];

  return (
    <div className="p-6 space-y-6">
      {/* Suggestions Panel */}
      <div className="transform transition duration-300 hover:scale-105">
        <SuggestionsPanel tasks={tasks} />
      </div>
      <hr className="hr-divider" />


      {/* Life in Weeks Card */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 transform transition duration-300 hover:scale-105">
          <LifeInWeeks />
        </div>
      </div>
     <hr className="hr-divider" />


      {/* Diary */}
      <Diary />
     <hr className="hr-divider" />


      {/* Calendar Card */}
      <div className="flex-1 transform transition duration-300 hover:scale-105">
        <SchedulerCalendar tasks={tasks} />
      </div>
     <hr className="hr-divider" />


      {/* Scheduler input form */}
      <div className="transform transition duration-300 hover:scale-105">
        <Scheduler />
      </div>
    </div>
  );
};


export default SchedulerMode;
