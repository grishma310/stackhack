import React from "react";
import AttendanceTable from "./AttendanceTable";

export default function Attendance({ attendance }) {
  return (
    <div style={{ background: "#f8fbff", padding: 20 }}>
      <h2 style={{ color: "#003c8f" }}>Attendance Summary</h2>
      <AttendanceTable records={attendance} />
    </div>
  );
}
