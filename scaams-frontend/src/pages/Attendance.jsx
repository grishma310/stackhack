import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

/*
 - Student: view attendance
 - Faculty: mark attendance percentage for a student-course
*/

export default function Attendance() {
  const { user } = useAuth();
  const { students, getAttendanceByRegNo, postAttendance } = useData();
  const isFaculty = user?.role === "faculty";
  const isStudent = user?.role === "student";

  const [selReg, setSelReg] = useState(students[0]?.regNo || "");
  const [course, setCourse] = useState("CS101");
  const [percent, setPercent] = useState(80);
  const [msg, setMsg] = useState("");

  if (isStudent) {
    const regNo = user?.regNo || (user?.email || "").split("@")[0];
    const att = getAttendanceByRegNo(regNo);
    
    // Check for low attendance and show alert
    useEffect(() => {
      const lowAttendanceSubjects = Object.entries(att)
        .filter(([_, percent]) => percent < 75)
        .map(([course, percent]) => `${course}: ${percent}%`);
      
      if (lowAttendanceSubjects.length > 0) {
        alert(`⚠️ ATTENDANCE ALERT!\n\nYour attendance is below 75% in the following subjects:\n\n${lowAttendanceSubjects.join('\n')}\n\nPlease improve your attendance to meet the minimum requirement.`);
      }
    }, [att]);
    
    return (
      <div className="sc-shell">
        <Navbar />
        <div className="sc-main">
          <Sidebar />
          <main className="sc-content">
            <h1>My Attendance</h1>
            
            {/* Low Attendance Warning Banner */}
            {Object.entries(att).some(([_, percent]) => percent < 75) && (
              <div style={{
                marginTop: 16,
                marginBottom: 16,
                padding: 16,
                background: "#fff3cd",
                border: "2px solid #ffc107",
                borderRadius: 8,
                color: "#856404"
              }}>
                <h3 style={{ margin: 0, marginBottom: 8, color: "#856404" }}>⚠️ Attendance Warning</h3>
                <p style={{ margin: 0 }}>
                  Your attendance is below 75% in one or more subjects. Please improve your attendance to meet the minimum requirement of 75%.
                </p>
              </div>
            )}
            
            {Object.keys(att).length === 0 ? <p>No attendance records yet.</p> : (
              <ul>
                {Object.entries(att).map(([c, p]) => (
                  <li key={c} style={{ 
                    color: p < 75 ? '#d32f2f' : 'inherit',
                    fontWeight: p < 75 ? 'bold' : 'normal'
                  }}>
                    {c}: {p}% {p < 75 && '⚠️'}
                  </li>
                ))}
              </ul>
            )}
          </main>
        </div>
      </div>
    );
  }

  // faculty view
  return (
    <div className="sc-shell">
      <Navbar />
      <div className="sc-main">
        <Sidebar />
        <main className="sc-content">
          <h1>Mark Attendance</h1>

          <div style={{ display: "flex", gap: 10 }}>
            <select value={selReg} onChange={e => setSelReg(e.target.value)}>
              {students.map(s => <option key={s.regNo} value={s.regNo}>{s.regNo} — {s.name}</option>)}
            </select>

            <input value={course} onChange={e => setCourse(e.target.value)} />
            <input type="number" value={percent} onChange={e => setPercent(Number(e.target.value))} min={0} max={100} />

            <button onClick={() => {
              postAttendance(selReg, course, percent);
              setMsg("Attendance updated.");
              setTimeout(()=>setMsg(""), 2500);
            }}>Save</button>
          </div>

          {msg && <p>{msg}</p>}
        </main>
      </div>
    </div>
  );
}
