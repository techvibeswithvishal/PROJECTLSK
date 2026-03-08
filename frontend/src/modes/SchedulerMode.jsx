// src/modes/SchedulerMode.jsx

import React from "react";
import "./styling/schedulermode.css";

import SuggestionsPanel from "../components/SchedulerMode/SuggestionsPanel";
import LifeInWeeks from "../components/SchedulerMode/LifeInWeeks";
import Diary from "../components/SchedulerMode/Diary";
import SchedulerCalendar from "../components/SchedulerMode/SchedulerCalendar";
import Scheduler from "../components/SchedulerMode/Scheduler";

const SchedulerMode = () => {

const tasks = [];

return (

<div className="scheduler-container">

{/* Suggestions */}

<div className="scheduler-card">

<SuggestionsPanel tasks={tasks} />

</div>

<hr className="scheduler-divider" />


{/* Life in Weeks */}

<div className="scheduler-row">

<div className="scheduler-card">

<LifeInWeeks />

</div>

</div>

<hr className="scheduler-divider" />


{/* Diary */}

<div className="scheduler-card">

<Diary />

</div>

<hr className="scheduler-divider" />


{/* Calendar */}

<div className="scheduler-card">

<SchedulerCalendar tasks={tasks} />

</div>

<hr className="scheduler-divider" />


{/* Scheduler Form */}

<div className="scheduler-card">

<Scheduler />

</div>

</div>

);

};

export default SchedulerMode;