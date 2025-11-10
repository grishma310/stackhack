import React, { useState } from "react";
import { useData } from "../context/DataContext";
import "./styles/TimetableSelector.css";

/**
 * TimetableSelector.jsx
 * ---------------------------------------------
 * Used by faculty to select Subject, Date, and Period
 * before marking attendance.
 * 
 * Props:
 *  - onSelect({ subject, date, slot })
 * 
 * Example:
 * <TimetableSelector onSelect={(info) => console.log(info)} />
 */

export default function TimetableSelector({ onSelect }) {
  const { subjects } = useData();
  const [subject, setSubject] = useState(subjects[0] || "");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [slot, setSlot] = useState("Morning");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSelect) onSelect({ subject, date, slot });
  };

  return (
    <form className="ts-box" onSubmit={handleSubmit}>
      <div className="ts-field">
        <label>Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div className="ts-field">
        <label>Subject</label>
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        >
          {subjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="ts-field">
        <label>Period / Slot</label>
        <select value={slot} onChange={(e) => setSlot(e.target.value)}>
          <option value="Morning">Morning (9:00–12:00)</option>
          <option value="Afternoon">Afternoon (1:00–4:00)</option>
          <option value="Evening">Evening (4:00–6:00)</option>
        </select>
      </div>

      <button type="submit" className="ts-btn">
        Confirm
      </button>
    </form>
  );
}
