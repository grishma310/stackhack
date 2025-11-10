import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { studentAPI, attendanceAPI, marksAPI, subjectsAPI as coursesAPI } from "../services/mockApi";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

export default function StudentDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [gradesData, setGradesData] = useState([]);
  const [lowAttendanceAlert, setLowAttendanceAlert] = useState([]);
  const [selectedMid, setSelectedMid] = useState("mid1");

  useEffect(() => {
    if (user && !authLoading) {
      fetchStudentData();
    }
  }, [user, authLoading]);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      const regNo = user?.regNo || user?.regno;

      if (!regNo) {
        console.error("No registration number found");
        setLoading(false);
        return;
      }

      // Use user data directly if API fails
      setStudentData(user);

      // Fetch courses
      const coursesResponse = await coursesAPI.getAllCourses();
      setCourses(coursesResponse.data || []);

      // Fetch attendance - handle gracefully if no data
      try {
        const attendanceResponse = await attendanceAPI.getAttendanceByRegNo(regNo);
        const attData = attendanceResponse.data || {};
        setAttendanceData(attData);
      } catch (err) {
        console.log("No attendance data found");
        setAttendanceData({});
      }

      // Fetch grades - handle gracefully if no data
      try {
        const gradesResponse = await marksAPI.getGradesByRegNo(regNo);
        setGradesData(gradesResponse.data || []);
      } catch (err) {
        console.log("No grades data found");
        setGradesData([]);
      }

    } catch (error) {
      console.error("Error fetching student data:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAttendancePercentage = (courseCode) => {
    // Safety check: ensure attendanceData is an object
    if (!attendanceData || typeof attendanceData !== 'object') return 0;
    
    const percentage = attendanceData[courseCode] || 0;
    return percentage.toFixed(1);
  };

  const getGradeForCourse = (courseCode, examType) => {
    if (!Array.isArray(gradesData)) return null;
    const grade = gradesData.find(
      g => g.courseCode === courseCode && g.examType === examType
    );
    return grade;
  };

  const calculateMidTotal = (midData) => {
    if (!midData) return 0;
    const t5Total = (midData.t5 || []).reduce((sum, val) => sum + val, 0);
    return (midData.t1 || 0) + (midData.t2 || 0) + (midData.t3 || 0) + (midData.t4 || 0) + t5Total;
  };

  const calculateSGPA = () => {
    const externalGrades = gradesData.filter(g => g.examType === 'external');
    if (externalGrades.length === 0) return "N/A";
    
    let totalGradePoints = 0;
    let totalCredits = 0;
    
    externalGrades.forEach(grade => {
      const course = courses.find(c => c._id === grade.course || c.courseCode === grade.course?.courseCode);
      if (course && grade.gradePoints !== undefined) {
        totalGradePoints += grade.gradePoints * (course.credits || 3);
        totalCredits += (course.credits || 3);
      }
    });
    
    return totalCredits > 0 ? (totalGradePoints / totalCredits).toFixed(2) : "N/A";
  };

  const calculateAvgAttendance = () => {
    // Safety check: ensure attendanceData is an object
    if (!attendanceData || typeof attendanceData !== 'object' || Object.keys(attendanceData).length === 0) return 0;
    
    const percentages = Object.values(attendanceData);
    
    return percentages.length > 0 
      ? (percentages.reduce((sum, val) => sum + val, 0) / percentages.length).toFixed(1)
      : 0;
  };

  // Show loading if auth is still loading or if user doesn't exist
  if (authLoading || !user) {
    return (
      <div className="sc-shell">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          fontSize: '18px',
          color: '#003c8f'
        }}>
          Loading...
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="sc-shell">
        <Navbar />
        <div className="sc-main">
          <Sidebar />
          <main className="sc-content">
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="loading-spinner">Loading dashboard...</div>
            </div>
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
          {/* Low Attendance Alert */}
          {lowAttendanceAlert.length > 0 && (
            <div style={{
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
              padding: '20px',
              borderRadius: '12px',
              color: 'white',
              marginBottom: '24px',
              boxShadow: '0 4px 15px rgba(255, 107, 107, 0.3)',
              animation: 'pulse 2s infinite'
            }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '20px' }}>
                ⚠️ Low Attendance Alert!
              </h3>
              <p style={{ margin: '0 0 12px 0', fontSize: '14px' }}>
                Your attendance is below 75% in the following subjects:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {lowAttendanceAlert.map((item, index) => (
                  <div key={index} style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    padding: '12px',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span><strong>{item.courseCode}</strong> - {item.courseName}</span>
                    <span style={{
                      background: 'rgba(255, 255, 255, 0.3)',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontWeight: 'bold'
                    }}>
                      {item.percentage}%
                    </span>
                  </div>
                ))}
              </div>
              <p style={{ margin: '12px 0 0 0', fontSize: '13px', opacity: 0.9 }}>
                💡 Tip: You need to maintain at least 75% attendance to be eligible for exams.
              </p>
            </div>
          )}

          {/* Student Info Card */}
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '24px',
            borderRadius: '12px',
            color: 'white',
            marginBottom: '24px',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
          }}>
            <h1 style={{ margin: 0, fontSize: '28px', marginBottom: '8px' }}>
              Welcome, {studentData?.name || user?.name || "Student"}!
            </h1>
            <div style={{ display: 'flex', gap: '32px', marginTop: '12px', fontSize: '14px', flexWrap: 'wrap' }}>
              <div><strong>Registration No:</strong> {studentData?.regNo || user?.regNo}</div>
              <div><strong>Branch:</strong> {studentData?.branch || user?.branch || "N/A"}</div>
              <div><strong>Semester:</strong> {studentData?.semester || user?.semester || "N/A"}</div>
              <div><strong>Email:</strong> {studentData?.email || user?.email}</div>
            </div>
          </div>

          {/* Quick Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div style={{
              background: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: '2px solid #4caf50'
            }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>SGPA</div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#4caf50' }}>{calculateSGPA()}</div>
            </div>
            <div style={{
              background: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: `2px solid ${calculateAvgAttendance() < 75 ? '#f44336' : '#2196f3'}`
            }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>Avg Attendance</div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: calculateAvgAttendance() < 75 ? '#f44336' : '#2196f3' }}>
                {calculateAvgAttendance()}%
              </div>
            </div>
            <div style={{
              background: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: '2px solid #ff9800'
            }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>Total Courses</div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#ff9800' }}>{Array.isArray(courses) ? courses.length : 0}</div>
            </div>
            <div style={{
              background: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: '2px solid #9c27b0'
            }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>Year</div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#9c27b0' }}>
                {studentData?.year || "N/A"}
              </div>
            </div>
          </div>

          {/* Attendance Table */}
          <div style={{
            background: '#fff',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            marginBottom: '24px'
          }}>
            <h2 style={{ margin: '0 0 16px 0', fontSize: '20px', color: '#333' }}>📊 Attendance Overview</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5' }}>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Course Code</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Course Name</th>
                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Attendance %</th>
                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(courses) && courses.map((course, index) => {
                    const percentage = parseFloat(calculateAttendancePercentage(course.courseCode));
                    return (
                      <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '12px' }}>{course.courseCode}</td>
                        <td style={{ padding: '12px' }}>{course.courseName}</td>
                        <td style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold', color: percentage < 75 ? '#f44336' : '#4caf50' }}>
                          {percentage}%
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            background: percentage < 75 ? '#ffebee' : '#e8f5e9',
                            color: percentage < 75 ? '#f44336' : '#4caf50'
                          }}>
                            {percentage < 75 ? '⚠️ Low' : '✓ Good'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Marks Table */}
          <div style={{
            background: '#fff',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontSize: '20px', color: '#333' }}>📝 Marks Overview</h2>
              <select 
                value={selectedMid} 
                onChange={(e) => setSelectedMid(e.target.value)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid #ddd',
                  fontSize: '14px'
                }}
              >
                <option value="mid1">Mid 1</option>
                <option value="mid2">Mid 2</option>
                <option value="external">External</option>
              </select>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5' }}>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Course Code</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Course Name</th>
                    {selectedMid !== 'external' && (
                      <>
                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>T1</th>
                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>T2</th>
                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>T3</th>
                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>T4</th>
                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>T5</th>
                      </>
                    )}
                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Total</th>
                    {selectedMid === 'external' && (
                      <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Grade</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(courses) && courses.map((course, index) => {
                    const grade = getGradeForCourse(course.courseCode, selectedMid);
                    return (
                      <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '12px' }}>{course.courseCode}</td>
                        <td style={{ padding: '12px' }}>{course.courseName}</td>
                        {selectedMid !== 'external' && grade?.mid && (
                          <>
                            <td style={{ padding: '12px', textAlign: 'center' }}>{grade.mid.t1 || '-'}</td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>{grade.mid.t2 || '-'}</td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>{grade.mid.t3 || '-'}</td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>{grade.mid.t4 || '-'}</td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              {grade.mid.t5 ? grade.mid.t5.join(', ') : '-'}
                            </td>
                          </>
                        )}
                        {selectedMid !== 'external' && !grade?.mid && (
                          <>
                            <td style={{ padding: '12px', textAlign: 'center' }}>-</td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>-</td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>-</td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>-</td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>-</td>
                          </>
                        )}
                        <td style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold' }}>
                          {selectedMid === 'external' 
                            ? (grade?.external || '-')
                            : (grade?.mid ? calculateMidTotal(grade.mid) : '-')
                          }
                        </td>
                        {selectedMid === 'external' && (
                          <td style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold', color: '#4caf50' }}>
                            {grade?.grade || '-'}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
        .loading-spinner {
          font-size: 18px;
          color: #667eea;
          animation: pulse 1.5s infinite;
        }
      `}</style>
    </div>
  );
}
