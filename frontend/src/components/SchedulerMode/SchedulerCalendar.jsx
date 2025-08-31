import React, { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import Button from "./button";

const SchedulerCalendar = () => {
  const [showCalendar, setShowCalendar] = useState(false);
  const [date, setDate] = useState(new Date());

  return (
    <div className="rounded-2xl shadow-lg bg-white p-4 cursor-pointer transition transform hover:scale-105">
      <h2 className="text-xl font-bold mb-2">📅 Today's Date</h2>
      <div className="text-center mb-2">
        <span className="font-semibold text-blue-600">{date.toDateString()}</span>
      </div>

      <Button onClick={() => setShowCalendar(!showCalendar)}>
        {showCalendar ? "Hide Calendar" : "View Calendar"}
      </Button>

      {showCalendar && (
        <div className="mt-4">
          <Calendar
            value={date}
            onChange={setDate}
            tileClassName={({ date: d }) =>
              d.toDateString() === new Date().toDateString()
                ? "bg-blue-500 text-white rounded-full"
                : null
            }
          />
        </div>
      )}
    </div>
  );
};

export default SchedulerCalendar;
