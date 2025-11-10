import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

/*
  Shared marks page:
  - Student: view their marks
  - Faculty: select student + course and post marks
*/

export default function Marks() {
  const { user } = useAuth();
  const { students, getMarksByRegNo, postMarks } = useData();
  const isFaculty = user?.role === "faculty";
  const isStudent = user?.role === "student";

  const [selReg, setSelReg] = useState(students[0]?.regNo || "");
  const [course, setCourse] = useState("CS101");
  const [t1, setT1] = useState(0);
  const [t2, setT2] = useState(0);
  const [t3, setT3] = useState(0);
  const [t4, setT4] = useState(0);
  const [t5a, setT5a] = useState(0);
  const [t5b, setT5b] = useState(0);
  const [external, setExternal] = useState(0);
  const [msg, setMsg] = useState("");

  // student view
  if (isStudent) {
    // Get regNo and convert to lowercase for consistency
    const regNo = (user?.regNo || (user?.email || "").split("@")[0]).toLowerCase();
    const marks = getMarksByRegNo(regNo);
    
    console.log("Student RegNo:", regNo);
    console.log("Marks Data:", marks);
    console.log("All marks in localStorage:", JSON.parse(localStorage.getItem('scaams_marks') || '{}'));
    return (
      <div className="sc-shell">
        <Navbar />
        <div className="sc-main">
          <Sidebar />
          <main className="sc-content">
            <h1>My Marks</h1>
            {Object.keys(marks).length === 0 ? <p>No marks posted yet.</p> : (
              <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ddd" }}>
                <thead>
                  <tr style={{ background: "#003c8f", color: "white" }}>
                    <th style={{ padding: "12px", textAlign: "left" }}>Subject</th>
                    <th style={{ padding: "12px", textAlign: "center" }}>Mid 1</th>
                    <th style={{ padding: "12px", textAlign: "center" }}>Mid 2</th>
                    <th style={{ padding: "12px", textAlign: "center" }}>External</th>
                    <th style={{ padding: "12px", textAlign: "center" }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(marks).map(([sub, m]) => {
                    // Calculate Mid 1 total
                    const mid1Total = m.mid1 
                      ? (m.mid1.t1||0) + (m.mid1.t2||0) + (m.mid1.t3||0) + (m.mid1.t4||0) + 
                        (Array.isArray(m.mid1.t5) ? m.mid1.t5.reduce((a,b)=>a+b,0) : 0)
                      : 0;
                    
                    // Calculate Mid 2 total
                    const mid2Total = m.mid2 
                      ? (m.mid2.t1||0) + (m.mid2.t2||0) + (m.mid2.t3||0) + (m.mid2.t4||0) + 
                        (Array.isArray(m.mid2.t5) ? m.mid2.t5.reduce((a,b)=>a+b,0) : 0)
                      : 0;
                    
                    const externalMarks = m.external || 0;
                    const grandTotal = mid1Total + mid2Total + externalMarks;
                    
                    return <tr key={sub} style={{ borderBottom: "1px solid #ddd" }}>
                      <td style={{ padding: "12px" }}>{sub}</td>
                      <td style={{ padding: "12px", textAlign: "center" }}>{mid1Total > 0 ? mid1Total : "-"}</td>
                      <td style={{ padding: "12px", textAlign: "center" }}>{mid2Total > 0 ? mid2Total : "-"}</td>
                      <td style={{ padding: "12px", textAlign: "center" }}>{externalMarks > 0 ? externalMarks : "-"}</td>
                      <td style={{ padding: "12px", textAlign: "center", fontWeight: "bold" }}>{grandTotal}</td>
                    </tr>
                  })}
                </tbody>
              </table>
            )}
          </main>
        </div>
      </div>
    );
  }

  // faculty view: form to post marks
  return (
    <div className="sc-shell">
      <Navbar />
      <div className="sc-main">
        <Sidebar />
        <main className="sc-content">
          <h1>Post / Update Marks</h1>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "end" }}>
            <div>
              <label>Student</label>
              <select value={selReg} onChange={e => setSelReg(e.target.value)}>
                {students.map(s => <option key={s.regNo} value={s.regNo}>{s.regNo} — {s.name}</option>)}
              </select>
            </div>

            <div>
              <label>Course Code</label>
              <input value={course} onChange={e => setCourse(e.target.value)} />
            </div>

            <div><label>T1</label><input type="number" value={t1} onChange={e=>setT1(Number(e.target.value))} /></div>
            <div><label>T2</label><input type="number" value={t2} onChange={e=>setT2(Number(e.target.value))} /></div>
            <div><label>T3</label><input type="number" value={t3} onChange={e=>setT3(Number(e.target.value))} /></div>
            <div><label>T4</label><input type="number" value={t4} onChange={e=>setT4(Number(e.target.value))} /></div>
            <div><label>T5a</label><input type="number" value={t5a} onChange={e=>setT5a(Number(e.target.value))} /></div>
            <div><label>T5b</label><input type="number" value={t5b} onChange={e=>setT5b(Number(e.target.value))} /></div>
            <div><label>External</label><input type="number" value={external} onChange={e=>setExternal(Number(e.target.value))} /></div>
          </div>

          <div style={{ marginTop: 12 }}>
            <button onClick={() => {
              postMarks(selReg, course, { t1, t2, t3, t4, t5: [t5a, t5b], external });
              setMsg("Marks posted/updated.");
              setTimeout(()=>setMsg(""), 3000);
            }}>Save Marks</button>
            {msg && <span style={{ marginLeft: 12 }}>{msg}</span>}
          </div>
        </main>
      </div>
    </div>
  );
}
