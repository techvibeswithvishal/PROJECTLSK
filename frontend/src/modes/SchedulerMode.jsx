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
    <div className="scheduler-page">
      <div className="scheduler-bg-orb orb1"></div>
      <div className="scheduler-bg-orb orb2"></div>
      <div className="scheduler-bg-grid"></div>

      <div className="scheduler-shell">
        <header className="scheduler-hero">
          <div className="scheduler-badge">
            ⚡ Productivity Mode
          </div>

          <h1 className="scheduler-title">
            Smart Life Scheduler
          </h1>

          <p className="scheduler-subtitle">
            Plan your tasks, track your life,
            organize your diary, and stay
            consistent every day.
          </p>

          <div className="scheduler-stats">
            <div className="stat-card">
              <span>📅</span>
              <strong>Calendar</strong>
            </div>

            <div className="stat-card">
              <span>📝</span>
              <strong>Diary</strong>
            </div>

            <div className="stat-card">
              <span>🎯</span>
              <strong>Goals</strong>
            </div>

            <div className="stat-card">
              <span>📈</span>
              <strong>Growth</strong>
            </div>
          </div>
        </header>

        <section className="scheduler-grid">
          <div className="scheduler-panel wide glass reveal">
            <div className="panel-head">
              <h3>✨ Suggestions</h3>
              <span>AI Guidance</span>
            </div>
            <SuggestionsPanel tasks={tasks} />
          </div>

          <div className="scheduler-panel glass reveal delay1">
            <div className="panel-head">
              <h3>🧬 Life in Weeks</h3>
              <span>Perspective</span>
            </div>
            <LifeInWeeks />
          </div>

          <div className="scheduler-panel glass reveal delay2">
            <div className="panel-head">
              <h3>📔 Diary</h3>
              <span>Daily Notes</span>
            </div>
            <Diary />
          </div>

          <div className="scheduler-panel wide glass reveal delay3">
            <div className="panel-head">
              <h3>🗓 Calendar</h3>
              <span>Visual Planner</span>
            </div>
            <SchedulerCalendar tasks={tasks} />
          </div>

          <div className="scheduler-panel wide glass reveal delay4">
            <div className="panel-head">
              <h3>🚀 Task Scheduler</h3>
              <span>Create Actions</span>
            </div>
            <Scheduler />
          </div>
        </section>
      </div>
    </div>
  );
};

export default SchedulerMode;