import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { attendanceAPI, subjectsAPI as coursesAPI } from "../services/mockApi";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

export default function StudentAttendance() {
  const { user } = useAuth();
  const [attendanceData, setAttendanceData] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const regNo = user?.regno || user?.regNo || (user?.email || "").split("@")[0];

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  const fetchAttendanceData = async () => {
    try {
      setLoading(true);
      const [attendanceResponse, coursesResponse] = await Promise.all([
        attendanceAPI.getAttendanceByRegNo(regNo),
        coursesAPI.getAllCourses()
      ]);
      setAttendanceData(attendanceResponse.data || {});
      setCourses(coursesResponse.data || []);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAttendancePercentage = (courseCode) => {
    if (!attendanceData || typeof attendanceData !== 'object') return 0;
    return attendanceData[courseCode] || 0;
  };

  const getAttendanceStats = () => {
    const stats = {};
    courses.forEach(course => {
      const percentage = calculateAttendancePercentage(course.courseCode);
      stats[course.courseCode] = {
        courseName: course.courseName,
        percentage: parseFloat(percentage)
      };
    });
    return stats;
  };

  const attendance = getAttendanceStats();

  // Check for low attendance and show alert
  useEffect(() => {
    if (Object.keys(attendance).length === 0) return;
    const lowAttendanceSubjects = Object.entries(attendance)
      .filter(([_, data]) => data.percentage < 75)
      .map(([course, data]) => `${course}: ${data.percentage}%`);
    
    if (lowAttendanceSubjects.length > 0) {
      alert(`⚠️ ATTENDANCE ALERT!\n\nYour attendance is below 75% in the following subjects:\n\n${lowAttendanceSubjects.join('\n')}\n\nPlease improve your attendance to meet the minimum requirement.`);
    }
  }, [attendance]);

  if (loading) {
    return (
      <div className="sc-shell">
        <Navbar />
        <div className="sc-main">
          <Sidebar />
          <main className="sc-content">
            <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="sc-shell">
      <Navbar />
      <div className="sc-main">
        <Sidebar />
        <main className="sc-content">
          <h1>My Attendance</h1>
          <p>View your attendance records across all subjects</p>

          {/* Low Attendance Warning Banner */}
          {Object.entries(attendance).some(([_, data]) => data.percentage < 75) && (
            <div style={{
              marginTop: 16,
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

          <section style={{ marginTop: 24 }}>
            {Object.keys(attendance).length === 0 ? (
              <p>No attendance records available yet.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12 }}>
                <thead>
                  <tr style={{ background: "#003c8f", color: "white" }}>
                    <th style={{ padding: 12, textAlign: "left" }}>Subject Code</th>
                    <th style={{ padding: 12, textAlign: "left" }}>Attendance %</th>
                    <th style={{ padding: 12, textAlign: "left" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(attendance).map(([course, data]) => (
                    <tr key={course} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: 12 }}>{course} - {data.courseName}</td>
                      <td style={{ padding: 12 }}>{data.percentage}%</td>
                      <td style={{ padding: 12 }}>
                        <span
                          style={{
                            padding: "4px 12px",
                            borderRadius: "4px",
                            background: data.percentage >= 75 ? "#4caf50" : "#f44336",
                            color: "white",
                            fontSize: "12px",
                          }}
                        >
                          {data.percentage >= 75 ? "Good" : "Low"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {Object.keys(attendance).length > 0 && (
            <section style={{ marginTop: 24, padding: 16, background: "#f5f5f5", borderRadius: 8 }}>
              <h3 style={{ marginBottom: 8 }}>Attendance Summary</h3>
              <p>
                <strong>Total Subjects:</strong> {Object.keys(attendance).length}
              </p>
              <p>
                <strong>Average Attendance:</strong>{" "}
                {(
                  Object.values(attendance).reduce((sum, data) => sum + data.percentage, 0) /
                  Object.keys(attendance).length
                ).toFixed(1)}
                %
              </p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
