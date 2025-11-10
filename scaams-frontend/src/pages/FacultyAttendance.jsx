import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

export default function FacultyAttendance() {
  const { user } = useAuth();
  const { students, postAttendance } = useData();
  
  const [selectedCourse, setSelectedCourse] = useState("CS101");
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [submitMsg, setSubmitMsg] = useState("");

  // Get today's date only
  const today = new Date().toISOString().split('T')[0];
  const todayFormatted = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  // Toggle attendance for a student (today only)
  const toggleAttendance = (regNo) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [regNo]: !prev[regNo]
    }));
  };

  // Mark all students present
  const markAllPresent = () => {
    const updated = {};
    students.forEach(student => {
      updated[student.regNo] = true;
    });
    setAttendanceRecords(updated);
  };

  // Mark all students absent
  const markAllAbsent = () => {
    const updated = {};
    students.forEach(student => {
      updated[student.regNo] = false;
    });
    setAttendanceRecords(updated);
  };

  // Submit attendance for all students
  const handleSubmit = () => {
    let presentCount = 0;
    let absentCount = 0;

    // Count present and absent students
    students.forEach(student => {
      if (attendanceRecords[student.regNo]) {
        presentCount++;
      } else {
        absentCount++;
      }
    });

    // For now, we'll just show a success message
    // In a real system, this would save to database with date
    setSubmitMsg(`✓ Attendance posted for ${today}: ${presentCount} Present, ${absentCount} Absent in ${selectedCourse}`);
    setTimeout(() => {
      setSubmitMsg("");
      setAttendanceRecords({}); // Clear after submit
    }, 4000);
  };

  return (
    <div className="sc-shell">
      <Navbar />
      <div className="sc-main">
        <Sidebar />
        <main className="sc-content">
          <h1>Post Attendance - {todayFormatted}</h1>
          <p>Mark today's attendance by checking the boxes for present students</p>

          {/* Course Selection */}
          <div style={{ 
            background: "#fff", 
            padding: 20, 
            borderRadius: 8, 
            marginTop: 20,
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
          }}>
            <div style={{ display: "flex", gap: 20, marginBottom: 20, alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", marginBottom: 8, fontWeight: "600", color: "#333" }}>
                  Select Course
                </label>
                <select 
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 6,
                    border: "1px solid #ddd",
                    fontSize: 14,
                    width: "100%",
                    maxWidth: 300
                  }}
                >
                  <option value="CS101">CS101 - Computer Science</option>
                  <option value="CS102">CS102 - Data Structures</option>
                  <option value="CS103">CS103 - Algorithms</option>
                  <option value="MATH101">MATH101 - Mathematics</option>
                  <option value="PHY101">PHY101 - Physics</option>
                </select>
              </div>

              {/* Quick Actions */}
              <div style={{ display: "flex", gap: 12 }}>
                <button
                  onClick={markAllPresent}
                  style={{
                    padding: "10px 20px",
                    background: "#4caf50",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontWeight: "500",
                    fontSize: 14
                  }}
                >
                  ✓ Mark All Present
                </button>
                <button
                  onClick={markAllAbsent}
                  style={{
                    padding: "10px 20px",
                    background: "#f44336",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontWeight: "500",
                    fontSize: 14
                  }}
                >
                  ✗ Mark All Absent
                </button>
              </div>
            </div>

            {/* Attendance Table - Today Only */}
            <div style={{ overflowX: "auto", marginTop: 20 }}>
              <table style={{ 
                width: "100%", 
                borderCollapse: "collapse",
                border: "2px solid #003c8f"
              }}>
                <thead>
                  <tr style={{ background: "#003c8f", color: "white" }}>
                    <th style={{ 
                      padding: 12, 
                      textAlign: "left",
                      border: "1px solid #fff",
                      width: "15%"
                    }}>
                      Reg No
                    </th>
                    <th style={{ 
                      padding: 12, 
                      textAlign: "left",
                      border: "1px solid #fff",
                      width: "30%"
                    }}>
                      Student Name
                    </th>
                    <th style={{ 
                      padding: 12, 
                      textAlign: "left",
                      border: "1px solid #fff",
                      width: "15%"
                    }}>
                      Branch
                    </th>
                    <th style={{ 
                      padding: 12, 
                      textAlign: "center",
                      border: "1px solid #fff",
                      width: "20%"
                    }}>
                      Present Today
                    </th>
                    <th style={{ 
                      padding: 12, 
                      textAlign: "center",
                      border: "1px solid #fff",
                      width: "20%"
                    }}>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ padding: 20, textAlign: "center", color: "#666" }}>
                        No students found
                      </td>
                    </tr>
                  ) : (
                    students.map((student) => {
                      const isPresent = attendanceRecords[student.regNo];
                      return (
                        <tr key={student.regNo} style={{ 
                          borderBottom: "1px solid #ddd",
                          background: isPresent ? "#e8f5e9" : "white"
                        }}>
                          <td style={{ 
                            padding: 12,
                            fontWeight: "600",
                            border: "1px solid #ddd"
                          }}>
                            {student.regNo}
                          </td>
                          <td style={{ 
                            padding: 12,
                            border: "1px solid #ddd"
                          }}>
                            {student.name}
                          </td>
                          <td style={{ 
                            padding: 12,
                            border: "1px solid #ddd"
                          }}>
                            {student.branch}
                          </td>
                          <td style={{ 
                            padding: 12, 
                            textAlign: "center",
                            border: "1px solid #ddd"
                          }}>
                            <input
                              type="checkbox"
                              checked={isPresent || false}
                              onChange={() => toggleAttendance(student.regNo)}
                              style={{
                                width: 20,
                                height: 20,
                                cursor: "pointer"
                              }}
                            />
                          </td>
                          <td style={{ 
                            padding: 12, 
                            textAlign: "center",
                            border: "1px solid #ddd"
                          }}>
                            <span
                              style={{
                                padding: "6px 16px",
                                borderRadius: 4,
                                background: isPresent ? "#4caf50" : "#f44336",
                                color: "white",
                                fontSize: 13,
                                fontWeight: "500"
                              }}
                            >
                              {isPresent ? "Present" : "Absent"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Submit Button */}
            <div style={{ marginTop: 24, display: "flex", gap: 12, alignItems: "center" }}>
              <button
                onClick={handleSubmit}
                style={{
                  padding: "12px 32px",
                  background: "#003c8f",
                  color: "white",
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: 16
                }}
              >
                Submit Attendance
              </button>
              
              {submitMsg && (
                <div style={{
                  padding: 12,
                  background: submitMsg.includes("⚠️") ? "#fff3cd" : "#e8f5e9",
                  color: submitMsg.includes("⚠️") ? "#856404" : "#2e7d32",
                  borderRadius: 6,
                  fontWeight: "500"
                }}>
                  {submitMsg}
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div style={{
            background: "#f5f5f5",
            padding: 16,
            borderRadius: 8,
            marginTop: 20
          }}>
            <h3 style={{ marginBottom: 8 }}>Today's Summary</h3>
            <p style={{ margin: 0 }}>
              <strong>Total Students:</strong> {students.length} | 
              <strong style={{ marginLeft: 16, color: "#4caf50" }}>Present:</strong> {Object.values(attendanceRecords).filter(v => v).length} | 
              <strong style={{ marginLeft: 16, color: "#f44336" }}>Absent:</strong> {students.length - Object.values(attendanceRecords).filter(v => v).length}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
