import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { studentAPI, attendanceAPI, marksAPI, subjectsAPI as coursesAPI } from "../services/mockApi";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBranch, setFilterBranch] = useState("all");

  useEffect(() => {
    if (user && !authLoading) {
      fetchData();
    }
  }, [user, authLoading]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch all students - handle gracefully
      try {
        const studentsResponse = await studentAPI.getAllStudents();
        setStudents(studentsResponse.data || []);
      } catch (err) {
        console.log("No students data found");
        setStudents([]);
      }

      // Fetch all courses
      const coursesResponse = await coursesAPI.getAllCourses();
      setCourses(coursesResponse.data || []);

    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const viewStudentDetails = async (regNo) => {
    try {
      setLoading(true);
      setSelectedStudent(regNo);

      // Fetch student details with attendance and grades
      const studentResponse = await studentAPI.getStudentByRegNo(regNo);
      const attendanceResponse = await attendanceAPI.getAttendanceByRegNo(regNo);
      const gradesResponse = await marksAPI.getGradesByRegNo(regNo);

      setStudentDetails({
        student: studentResponse.data,
        attendance: attendanceResponse.data || [],
        grades: gradesResponse.data || []
      });

    } catch (error) {
      console.error("Error fetching student details:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAttendancePercentage = (regNo) => {
    if (!studentDetails || studentDetails.student.regNo !== regNo) return "N/A";
    
    const attendance = studentDetails.attendance;
    if (attendance.length === 0) return "0";
    
    const courseAttendance = {};
    attendance.forEach(record => {
      const courseCode = record.course?.courseCode || record.courseCode;
      if (!courseAttendance[courseCode]) {
        courseAttendance[courseCode] = { present: 0, total: 0 };
      }
      courseAttendance[courseCode].total++;
      if (record.status === 'present' || record.status === 'late') {
        courseAttendance[courseCode].present++;
      }
    });
    
    const percentages = Object.values(courseAttendance).map(
      att => (att.present / att.total) * 100
    );
    
    return percentages.length > 0 
      ? (percentages.reduce((sum, val) => sum + val, 0) / percentages.length).toFixed(1)
      : "0";
  };

  const calculateSGPA = (regNo) => {
    if (!studentDetails || studentDetails.student.regNo !== regNo) return "N/A";
    
    const externalGrades = studentDetails.grades.filter(g => g.examType === 'external');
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

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.regNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = filterBranch === "all" || student.branch === filterBranch;
    return matchesSearch && matchesBranch;
  });

  const branches = [...new Set(students.map(s => s.branch))];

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

  if (loading && students.length === 0) {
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
          {/* Admin Info Card */}
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '24px',
            borderRadius: '12px',
            color: 'white',
            marginBottom: '24px',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
          }}>
            <h1 style={{ margin: 0, fontSize: '28px', marginBottom: '8px' }}>
              Admin Dashboard
            </h1>
            <div style={{ display: 'flex', gap: '32px', marginTop: '12px', fontSize: '14px', flexWrap: 'wrap' }}>
              <div><strong>Admin:</strong> {user?.name || "Administrator"}</div>
              <div><strong>Email:</strong> {user?.email}</div>
              <div><strong>Role:</strong> System Administrator</div>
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
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>Total Students</div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#4caf50' }}>{students.length}</div>
            </div>
            <div style={{
              background: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: '2px solid #2196f3'
            }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>Total Courses</div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#2196f3' }}>{courses.length}</div>
            </div>
            <div style={{
              background: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: '2px solid #ff9800'
            }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>Branches</div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#ff9800' }}>{branches.length}</div>
            </div>
            <div style={{
              background: '#fff',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: '2px solid #9c27b0'
            }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>Active Students</div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#9c27b0' }}>
                {students.filter(s => s.isActive !== false).length}
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          <div style={{
            background: '#fff',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            marginBottom: '24px'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                  🔍 Search Students
                </label>
                <input
                  type="text"
                  placeholder="Search by name or registration number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #ddd',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                  🎓 Filter by Branch
                </label>
                <select
                  value={filterBranch}
                  onChange={(e) => setFilterBranch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #ddd',
                    fontSize: '14px'
                  }}
                >
                  <option value="all">All Branches</option>
                  {branches.map(branch => (
                    <option key={branch} value={branch}>{branch}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Students Table */}
          <div style={{
            background: '#fff',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ margin: '0 0 16px 0', fontSize: '20px', color: '#333' }}>
              👥 All Students ({filteredStudents.length})
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5' }}>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Reg No</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Branch</th>
                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Semester</th>
                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Email</th>
                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px', fontWeight: '600' }}>{student.regNo}</td>
                      <td style={{ padding: '12px' }}>{student.name}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          background: '#e3f2fd',
                          color: '#1976d2'
                        }}>
                          {student.branch}
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>{student.semester || "N/A"}</td>
                      <td style={{ padding: '12px', textAlign: 'center', fontSize: '13px' }}>{student.email}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <button
                          onClick={() => viewStudentDetails(student.regNo)}
                          style={{
                            padding: '6px 16px',
                            borderRadius: '6px',
                            border: 'none',
                            background: '#667eea',
                            color: 'white',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '13px'
                          }}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Student Details Modal */}
          {selectedStudent && studentDetails && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000,
              padding: '20px'
            }}>
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '32px',
                maxWidth: '800px',
                width: '100%',
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h2 style={{ margin: 0, fontSize: '24px', color: '#333' }}>
                    Student Details
                  </h2>
                  <button
                    onClick={() => {
                      setSelectedStudent(null);
                      setStudentDetails(null);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      fontSize: '32px',
                      cursor: 'pointer',
                      color: '#666',
                      lineHeight: '1'
                    }}
                  >
                    ×
                  </button>
                </div>

                {/* Student Info */}
                <div style={{
                  background: '#f5f5f5',
                  padding: '20px',
                  borderRadius: '8px',
                  marginBottom: '24px'
                }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Name</div>
                      <div style={{ fontWeight: '600', fontSize: '16px' }}>{studentDetails.student.name}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Registration No</div>
                      <div style={{ fontWeight: '600', fontSize: '16px' }}>{studentDetails.student.regNo}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Branch</div>
                      <div style={{ fontWeight: '600', fontSize: '16px' }}>{studentDetails.student.branch}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Semester</div>
                      <div style={{ fontWeight: '600', fontSize: '16px' }}>{studentDetails.student.semester || "N/A"}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Email</div>
                      <div style={{ fontWeight: '600', fontSize: '14px' }}>{studentDetails.student.email}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Year</div>
                      <div style={{ fontWeight: '600', fontSize: '16px' }}>{studentDetails.student.year || "N/A"}</div>
                    </div>
                  </div>
                </div>

                {/* Performance Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                  <div style={{
                    background: '#e8f5e9',
                    padding: '16px',
                    borderRadius: '8px',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>SGPA</div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: '#4caf50' }}>
                      {calculateSGPA(selectedStudent)}
                    </div>
                  </div>
                  <div style={{
                    background: calculateAttendancePercentage(selectedStudent) < 75 ? '#ffebee' : '#e3f2fd',
                    padding: '16px',
                    borderRadius: '8px',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>Avg Attendance</div>
                    <div style={{
                      fontSize: '28px',
                      fontWeight: '700',
                      color: calculateAttendancePercentage(selectedStudent) < 75 ? '#f44336' : '#2196f3'
                    }}>
                      {calculateAttendancePercentage(selectedStudent)}%
                    </div>
                  </div>
                </div>

                {/* Attendance Summary */}
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '16px', marginBottom: '12px', color: '#333' }}>
                    📊 Attendance Summary
                  </h3>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    Total Records: {studentDetails.attendance.length}
                  </div>
                </div>

                {/* Grades Summary */}
                <div>
                  <h3 style={{ fontSize: '16px', marginBottom: '12px', color: '#333' }}>
                    📝 Grades Summary
                  </h3>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    Total Grades: {studentDetails.grades.length}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <style>{`
        .loading-spinner {
          font-size: 18px;
          color: #667eea;
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
