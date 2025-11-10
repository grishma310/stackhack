import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

export default function FacultyMarksEntry() {
  const { user } = useAuth();
  const { students, getAllSubjects, postMarks, getStudent } = useData();

  const allSubjects = getAllSubjects();
  
  const [selectedStudent, setSelectedStudent] = useState(students[0]?.regNo || "");
  const [selectedCourse, setSelectedCourse] = useState(allSubjects[0]?.code || "");
  const [selectedMid, setSelectedMid] = useState("mid1");
  const [t1, setT1] = useState(0);
  const [t2, setT2] = useState(0);
  const [t3, setT3] = useState(0);
  const [t4, setT4] = useState(0);
  const [t5_1, setT5_1] = useState(0);
  const [t5_2, setT5_2] = useState(0);
  const [t5_3, setT5_3] = useState(0);
  const [t5_4, setT5_4] = useState(0);
  const [external, setExternal] = useState(0);
  const [message, setMessage] = useState("");

  const studentInfo = getStudent(selectedStudent);
  const selectedSubject = allSubjects.find(s => s.code === selectedCourse);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const marksData = {
      [selectedMid]: {
        t1,
        t2,
        t3,
        t4,
        t5: [t5_1, t5_2, t5_3, t5_4],
      }
    };

    if (selectedMid === "external") {
      marksData.external = external;
    }
    
    postMarks(selectedStudent, selectedCourse, marksData);

    setMessage("✅ Marks posted successfully!");
    setTimeout(() => setMessage(""), 3000);
    
    // Reset form
    setT1(0);
    setT2(0);
    setT3(0);
    setT4(0);
    setT5_1(0);
    setT5_2(0);
    setT5_3(0);
    setT5_4(0);
    setExternal(0);
  };

  return (
    <div className="sc-shell">
      <Navbar />
      <div className="sc-main">
        <Sidebar />
        <main className="sc-content">
          <h1>Post Student Marks</h1>
          <p>Enter marks for internal assessments and external exams</p>

          <form onSubmit={handleSubmit} style={{ marginTop: 24 }}>
            {/* Student and Course Selection */}
            <div style={{ 
              background: '#f5f5f5', 
              padding: '20px', 
              borderRadius: '12px', 
              marginBottom: '24px',
              border: '2px solid #003c8f'
            }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600, color: '#003c8f' }}>
                    Select Student
                  </label>
                  <select
                    value={selectedStudent}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px",
                      borderRadius: "8px",
                      border: "2px solid #ddd",
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                    required
                  >
                    {students.map((s) => (
                      <option key={s.regNo} value={s.regNo}>
                        {s.regNo} - {s.name} ({s.branch})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600, color: '#003c8f' }}>
                    Select Course
                  </label>
                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px",
                      borderRadius: "8px",
                      border: "2px solid #ddd",
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                    required
                  >
                    {allSubjects.map((sub) => (
                      <option key={sub.code} value={sub.code}>
                        {sub.code} - {sub.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600, color: '#003c8f' }}>
                    Select Mid / External
                  </label>
                  <select
                    value={selectedMid}
                    onChange={(e) => setSelectedMid(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px",
                      borderRadius: "8px",
                      border: "2px solid #ddd",
                      fontSize: '14px',
                      fontWeight: '500',
                      background: '#fff'
                    }}
                    required
                  >
                    <option value="mid1">Mid 1</option>
                    <option value="mid2">Mid 2</option>
                    <option value="external">External Exam</option>
                  </select>
                </div>
              </div>
              
              {studentInfo && (
                <div style={{ 
                  background: '#fff', 
                  padding: '12px 16px', 
                  borderRadius: '8px',
                  fontSize: '13px',
                  display: 'flex',
                  gap: '24px'
                }}>
                  <span><strong>Student:</strong> {studentInfo.name}</span>
                  <span><strong>Branch:</strong> {studentInfo.branch}</span>
                  <span><strong>Semester:</strong> {studentInfo.semester}</span>
                  {selectedSubject && <span><strong>Credits:</strong> {selectedSubject.credits}</span>}
                </div>
              )}
            </div>

            {/* Internal Marks - Only shown for mid1/mid2 */}
            {(selectedMid === "mid1" || selectedMid === "mid2") && (
              <>
                <h3 style={{ marginBottom: 16, color: '#003c8f' }}>Internal Assessment Marks</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>T1 (14)</label>
                    <input
                      type="number"
                      value={t1}
                      onChange={(e) => setT1(Number(e.target.value))}
                      min={0}
                      max={14}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>T2 (3)</label>
                    <input
                      type="number"
                      value={t2}
                      onChange={(e) => setT2(Number(e.target.value))}
                      min={0}
                      max={3}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>T3 (3)</label>
                    <input
                      type="number"
                      value={t3}
                      onChange={(e) => setT3(Number(e.target.value))}
                      min={0}
                      max={3}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>T4 (20)</label>
                    <input
                      type="number"
                      value={t4}
                      onChange={(e) => setT4(Number(e.target.value))}
                      min={0}
                      max={20}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                    />
                  </div>
                </div>

                <h3 style={{ marginBottom: 16, color: '#003c8f' }}>T5 Assessments (4 Tests, Each 20 marks)</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>T5-1 (20)</label>
                    <input
                      type="number"
                      value={t5_1}
                      onChange={(e) => setT5_1(Number(e.target.value))}
                      min={0}
                      max={20}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>T5-2 (20)</label>
                    <input
                      type="number"
                      value={t5_2}
                      onChange={(e) => setT5_2(Number(e.target.value))}
                      min={0}
                      max={20}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>T5-3 (20)</label>
                    <input
                      type="number"
                      value={t5_3}
                      onChange={(e) => setT5_3(Number(e.target.value))}
                      min={0}
                      max={20}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>T5-4 (20)</label>
                    <input
                      type="number"
                      value={t5_4}
                      onChange={(e) => setT5_4(Number(e.target.value))}
                      min={0}
                      max={20}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                        fontSize: '16px',
                        fontWeight: '600'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginTop: 24, padding: 20, background: "#e3f2fd", borderRadius: 12, border: '2px solid #2196f3' }}>
                  <h4 style={{ marginBottom: 12, color: '#1976d2' }}>Total Internal Marks</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '14px', color: '#666' }}>T1+T2+T3+T4 = </span>
                      <span style={{ fontSize: '24px', fontWeight: '700', color: '#2196f3' }}>
                        {t1 + t2 + t3 + t4} / 40
                      </span>
                    </div>
                    <div>
                      <span style={{ fontSize: '14px', color: '#666' }}>T5 Total = </span>
                      <span style={{ fontSize: '24px', fontWeight: '700', color: '#2196f3' }}>
                        {t5_1 + t5_2 + t5_3 + t5_4} / 80
                      </span>
                    </div>
                    <div>
                      <span style={{ fontSize: '14px', color: '#666' }}>Grand Total = </span>
                      <span style={{ fontSize: '32px', fontWeight: '700', color: '#1976d2' }}>
                        {t1 + t2 + t3 + t4 + t5_1 + t5_2 + t5_3 + t5_4} / 120
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* External Marks - Only shown for external */}
            {selectedMid === "external" && (
              <>
                <h3 style={{ marginBottom: 16, color: '#003c8f' }}>External Examination Marks</h3>
                <div style={{ maxWidth: '400px' }}>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600, fontSize: '16px' }}>
                      External Marks (out of 100)
                    </label>
                    <input
                      type="number"
                      value={external}
                      onChange={(e) => setExternal(Number(e.target.value))}
                      min={0}
                      max={100}
                      style={{
                        width: "100%",
                        padding: "16px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                        fontSize: '20px',
                        fontWeight: '600',
                        textAlign: 'center'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginTop: 24, padding: 20, background: "#e8f5e9", borderRadius: 12, border: '2px solid #4caf50' }}>
                  <h4 style={{ marginBottom: 8, color: '#2e7d32' }}>External Marks Entered</h4>
                  <p style={{ fontSize: 32, fontWeight: 700, color: '#2e7d32', margin: 0 }}>
                    {external} / 100
                  </p>
                </div>
              </>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 32 }}>
              <button
                type="submit"
                style={{
                  padding: "16px 48px",
                  background: "linear-gradient(135deg, #003c8f 0%, #005cbf 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: 700,
                  fontSize: '16px',
                  cursor: "pointer",
                  boxShadow: '0 4px 12px rgba(0, 60, 143, 0.3)',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 16px rgba(0, 60, 143, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(0, 60, 143, 0.3)';
                }}
              >
                📝 Submit Marks
              </button>
              {message && (
                <span style={{ 
                  color: "#4caf50", 
                  fontWeight: 700, 
                  fontSize: '16px',
                  padding: '12px 24px',
                  background: '#e8f5e9',
                  borderRadius: '8px',
                  border: '2px solid #4caf50'
                }}>
                  {message}
                </span>
              )}
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
