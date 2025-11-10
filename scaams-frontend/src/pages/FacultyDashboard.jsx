import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

export default function FacultyDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { students, getAllSubjects, postMarks, postAttendance } = useData();
  const [loading, setLoading] = useState(false);
  const allCourses = getAllSubjects();
  const [selectedCourse, setSelectedCourse] = useState(allCourses[0]?.code || "");
  const [activeTab, setActiveTab] = useState("attendance");
  const [message, setMessage] = useState({ type: "", text: "" });

  // Demo Papers state
  const [demoPapers, setDemoPapers] = useState([]);
  const [paperTitle, setPaperTitle] = useState("");
  const [paperSubject, setPaperSubject] = useState("");
  const [paperType, setPaperType] = useState("Mid Exam");
  const [paperFile, setPaperFile] = useState(null);

  // Attendance state - now tracks by date and student
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [attendanceDates, setAttendanceDates] = useState(() => {
    // Generate last 15 dates
    const dates = [];
    for (let i = 14; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  });
  const [dateAttendance, setDateAttendance] = useState(() => {
    // Load from localStorage or initialize empty
    const saved = localStorage.getItem('scaams_date_attendance');
    return saved ? JSON.parse(saved) : {};
  });

  // Marks state
  const [selectedStudent, setSelectedStudent] = useState(students[0]?.regNo || "");
  const [examType, setExamType] = useState("mid1");
  const [marksData, setMarksData] = useState({
    t1: "",
    t2: "",
    t3: "",
    t4: "",
    t5_1: "",
    t5_2: "",
    external: ""
  });

  useEffect(() => {
    if (user && !authLoading) {
      loadDemoPapers();
    }
  }, [user, authLoading]);

  // Save dateAttendance to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('scaams_date_attendance', JSON.stringify(dateAttendance));
  }, [dateAttendance]);

  const loadDemoPapers = () => {
    const storedPapers = localStorage.getItem('demo_papers');
    if (storedPapers) {
      try {
        setDemoPapers(JSON.parse(storedPapers));
      } catch (error) {
        console.error('Error loading demo papers:', error);
        setDemoPapers([]);
      }
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 5000);
  };

  const handleAttendanceChange = (regNo, status) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [regNo]: status
    }));
  };

  // Toggle attendance checkbox for a specific date and student
  const toggleDateAttendance = (date, regNo) => {
    const key = `${selectedCourse}_${date}_${regNo}`;
    setDateAttendance(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Check if student is present on a specific date
  const isPresent = (date, regNo) => {
    const key = `${selectedCourse}_${date}_${regNo}`;
    return dateAttendance[key] || false;
  };

  const submitAttendance = async () => {
    try {
      if (!selectedCourse) {
        showMessage("error", "Please select a course");
        return;
      }

      const records = Object.entries(attendanceRecords);

      if (records.length === 0) {
        showMessage("error", "Please mark attendance for at least one student");
        return;
      }

      // Update attendance for each student
      records.forEach(([regNo, status]) => {
        // Get current attendance or default to 75%
        const currentPercent = 75; // You can fetch this from DataContext if needed
        // Increment by 2% if present, decrement by 1% if absent
        const newPercent = status === 'present' || status === 'late' 
          ? Math.min(100, currentPercent + 2)
          : Math.max(0, currentPercent - 1);
        postAttendance(regNo, selectedCourse, newPercent);
      });

      showMessage("success", `Attendance marked successfully for ${records.length} students`);
      setAttendanceRecords({});
    } catch (error) {
      console.error("Error submitting attendance:", error);
      showMessage("error", error.message || "Failed to submit attendance");
    }
  };

  const handleMarksChange = (field, value) => {
    setMarksData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const submitMarks = async () => {
    try {
      if (!selectedStudent || !selectedCourse) {
        showMessage("error", "Please select both student and course");
        return;
      }

      let marksObj = {};

      if (examType === 'external') {
        if (!marksData.external) {
          showMessage("error", "Please enter external marks");
          return;
        }
        marksObj.external = parseInt(marksData.external);
      } else {
        // Mid exam marks
        marksObj[examType] = {
          t1: parseInt(marksData.t1) || 0,
          t2: parseInt(marksData.t2) || 0,
          t3: parseInt(marksData.t3) || 0,
          t4: parseInt(marksData.t4) || 0,
          t5: [
            parseInt(marksData.t5_1) || 0,
            parseInt(marksData.t5_2) || 0
          ]
        };
      }

      postMarks(selectedStudent, selectedCourse, marksObj);

      showMessage("success", "Marks submitted successfully");
      
      // Reset form
      setMarksData({
        t1: "",
        t2: "",
        t3: "",
        t4: "",
        t5_1: "",
        t5_2: "",
        external: ""
      });
    } catch (error) {
      console.error("Error submitting marks:", error);
      showMessage("error", error.message || "Failed to submit marks");
    }
  };

  const handleUploadPaper = () => {
    if (!paperTitle || !paperSubject) {
      showMessage("error", "Please fill in all fields");
      return;
    }

    if (!paperFile) {
      showMessage("error", "Please select a file to upload");
      return;
    }

    // Read file and convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const fileData = e.target.result;
      
      const newPaper = {
        id: Date.now(),
        title: paperTitle,
        subject: paperSubject,
        type: paperType,
        uploadedBy: user?.name || "Faculty",
        uploadDate: new Date().toLocaleDateString(),
        fileName: paperFile.name,
        fileData: fileData, // Store base64 data
        fileType: paperFile.type,
        fileSize: (paperFile.size / 1024).toFixed(2) + ' KB'
      };

      const updatedPapers = [...demoPapers, newPaper];
      setDemoPapers(updatedPapers);
      localStorage.setItem('demo_papers', JSON.stringify(updatedPapers));

      showMessage("success", "Demo paper uploaded successfully!");
      
      // Reset form
      setPaperTitle("");
      setPaperSubject("");
      setPaperType("Mid Exam");
      setPaperFile(null);
      
      // Reset file input
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = '';
    };

    reader.readAsDataURL(paperFile);
  };

  const handleDeletePaper = (paperId) => {
    const updatedPapers = demoPapers.filter(paper => paper.id !== paperId);
    setDemoPapers(updatedPapers);
    localStorage.setItem('demo_papers', JSON.stringify(updatedPapers));
    showMessage("success", "Demo paper deleted successfully!");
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
          {/* Faculty Info Card */}
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '24px',
            borderRadius: '12px',
            color: 'white',
            marginBottom: '24px',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
          }}>
            <h1 style={{ margin: 0, fontSize: '28px', marginBottom: '8px' }}>
              Welcome, {user?.name || "Faculty"}!
            </h1>
            <div style={{ display: 'flex', gap: '32px', marginTop: '12px', fontSize: '14px', flexWrap: 'wrap' }}>
              <div><strong>Faculty ID:</strong> {user?.facultyId || "N/A"}</div>
              <div><strong>Department:</strong> {user?.branch || "N/A"}</div>
              <div><strong>Email:</strong> {user?.email}</div>
            </div>
          </div>

          {/* Message Alert */}
          {message.text && (
            <div style={{
              background: message.type === 'success' ? '#4caf50' : '#f44336',
              color: 'white',
              padding: '16px',
              borderRadius: '8px',
              marginBottom: '24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>{message.text}</span>
              <button 
                onClick={() => setMessage({ type: "", text: "" })}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'white',
                  fontSize: '20px',
                  cursor: 'pointer'
                }}
              >
                ×
              </button>
            </div>
          )}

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
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#2196f3' }}>{allCourses.length}</div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
            <button
              onClick={() => setActiveTab("attendance")}
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === "attendance" ? '#667eea' : '#f5f5f5',
                color: activeTab === "attendance" ? 'white' : '#666',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              📅 Mark Attendance
            </button>
            <button
              onClick={() => setActiveTab("marks")}
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === "marks" ? '#667eea' : '#f5f5f5',
                color: activeTab === "marks" ? 'white' : '#666',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              📝 Enter Marks
            </button>
            <button
              onClick={() => setActiveTab("demopapers")}
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === "demopapers" ? '#667eea' : '#f5f5f5',
                color: activeTab === "demopapers" ? 'white' : '#666',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              📑 Demo Papers
            </button>
          </div>

          {/* Attendance Tab */}
          {activeTab === "attendance" && (
            <div style={{
              background: '#fff',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', color: '#333' }}>
                📅 Mark Attendance
              </h2>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                  Select Course
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  style={{
                    width: '300px',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #ddd',
                    fontSize: '14px'
                  }}
                >
                  {allCourses.map(course => (
                    <option key={course.code} value={course.code}>
                      {course.code} - {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
                <table style={{ 
                  width: '100%', 
                  borderCollapse: 'collapse',
                  border: '1px solid #ddd',
                  fontSize: '12px'
                }}>
                  <thead>
                    <tr style={{ background: '#003c8f', color: 'white' }}>
                      <th style={{ 
                        padding: '10px 8px', 
                        textAlign: 'left', 
                        border: '1px solid #ddd',
                        position: 'sticky',
                        left: 0,
                        background: '#003c8f',
                        zIndex: 2,
                        minWidth: '120px'
                      }}>
                        Reg No
                      </th>
                      <th style={{ 
                        padding: '10px 8px', 
                        textAlign: 'left', 
                        border: '1px solid #ddd',
                        position: 'sticky',
                        left: '120px',
                        background: '#003c8f',
                        zIndex: 2,
                        minWidth: '150px'
                      }}>
                        Student Name
                      </th>
                      {attendanceDates.map(date => (
                        <th key={date} style={{ 
                          padding: '10px 8px', 
                          textAlign: 'center', 
                          border: '1px solid #ddd',
                          minWidth: '80px',
                          writingMode: 'vertical-rl',
                          transform: 'rotate(180deg)'
                        }}>
                          {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </th>
                      ))}
                      <th style={{ 
                        padding: '10px 8px', 
                        textAlign: 'center', 
                        border: '1px solid #ddd',
                        minWidth: '80px'
                      }}>
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => {
                      const presentCount = attendanceDates.filter(date => isPresent(date, student.regNo)).length;
                      return (
                        <tr key={student.regNo} style={{ borderBottom: '1px solid #ddd' }}>
                          <td style={{ 
                            padding: '8px', 
                            border: '1px solid #ddd',
                            position: 'sticky',
                            left: 0,
                            background: '#fff',
                            zIndex: 1,
                            fontWeight: '500'
                          }}>
                            {student.regNo}
                          </td>
                          <td style={{ 
                            padding: '8px', 
                            border: '1px solid #ddd',
                            position: 'sticky',
                            left: '120px',
                            background: '#fff',
                            zIndex: 1
                          }}>
                            {student.name}
                          </td>
                          {attendanceDates.map(date => (
                            <td key={date} style={{ 
                              padding: '4px', 
                              textAlign: 'center', 
                              border: '1px solid #ddd',
                              background: isPresent(date, student.regNo) ? '#e8f5e9' : '#fff'
                            }}>
                              <input
                                type="checkbox"
                                checked={isPresent(date, student.regNo)}
                                onChange={() => toggleDateAttendance(date, student.regNo)}
                                style={{
                                  width: '16px',
                                  height: '16px',
                                  cursor: 'pointer'
                                }}
                              />
                            </td>
                          ))}
                          <td style={{ 
                            padding: '8px', 
                            textAlign: 'center', 
                            border: '1px solid #ddd',
                            fontWeight: 'bold',
                            background: '#f5f5f5'
                          }}>
                            {presentCount}/{attendanceDates.length}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <p style={{ fontSize: '14px', color: '#666', marginBottom: '10px' }}>
                  ✓ Attendance is automatically saved as you check/uncheck boxes
                </p>
              </div>
            </div>
          )}

          {/* Marks Tab - Keep existing code */}
          {activeTab === "marks" && (
            <div style={{
              background: '#fff',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', color: '#333' }}>
                📝 Enter Marks
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Select Student
                  </label>
                  <select
                    value={selectedStudent}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #ddd',
                      fontSize: '14px'
                    }}
                  >
                    <option value="">-- Select Student --</option>
                    {students.map(student => (
                      <option key={student.regNo} value={student.regNo}>
                        {student.regNo} - {student.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Select Course
                  </label>
                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #ddd',
                      fontSize: '14px'
                    }}
                  >
                    {allCourses.map(course => (
                      <option key={course.code} value={course.code}>
                        {course.code} - {course.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Exam Type
                  </label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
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
              </div>

              {/* Marks Input Fields */}
              {examType !== 'external' ? (
                <div>
                  <h3 style={{ marginBottom: '16px', fontSize: '16px', color: '#666' }}>Internal Assessment Marks</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>T1 (Max 20)</label>
                      <input
                        type="number"
                        value={marksData.t1}
                        onChange={(e) => handleMarksChange('t1', e.target.value)}
                        max="20"
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>T2 (Max 20)</label>
                      <input
                        type="number"
                        value={marksData.t2}
                        onChange={(e) => handleMarksChange('t2', e.target.value)}
                        max="20"
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>T3 (Max 20)</label>
                      <input
                        type="number"
                        value={marksData.t3}
                        onChange={(e) => handleMarksChange('t3', e.target.value)}
                        max="20"
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>T4 (Max 20)</label>
                      <input
                        type="number"
                        value={marksData.t4}
                        onChange={(e) => handleMarksChange('t4', e.target.value)}
                        max="20"
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>T5-1 (Max 20)</label>
                      <input
                        type="number"
                        value={marksData.t5_1}
                        onChange={(e) => handleMarksChange('t5_1', e.target.value)}
                        max="20"
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>T5-2 (Max 20)</label>
                      <input
                        type="number"
                        value={marksData.t5_2}
                        onChange={(e) => handleMarksChange('t5_2', e.target.value)}
                        max="20"
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <h3 style={{ marginBottom: '16px', fontSize: '16px', color: '#666' }}>External Exam Marks</h3>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>External Marks (Max 100)</label>
                    <input
                      type="number"
                      value={marksData.external}
                      onChange={(e) => handleMarksChange('external', e.target.value)}
                      max="100"
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                </div>
              )}

              <button
                onClick={submitMarks}
                style={{
                  marginTop: '24px',
                  padding: '12px 32px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#667eea',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseOver={(e) => e.target.style.background = '#5568d3'}
                onMouseOut={(e) => e.target.style.background = '#667eea'}
              >
                Submit Marks
              </button>
            </div>
          )}

          {/* Demo Papers Tab */}
          {activeTab === "demopapers" && (
            <div style={{
              background: '#fff',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', color: '#333' }}>
                📝 Update Marks
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Select Student
                  </label>
                  <select
                    value={selectedStudent}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #ddd',
                      fontSize: '14px'
                    }}
                  >
                    <option value="">-- Select Student --</option>
                    {students.map(student => (
                      <option key={student.regNo} value={student.regNo}>
                        {student.regNo} - {student.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Select Course
                  </label>
                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #ddd',
                      fontSize: '14px'
                    }}
                  >
                    {allCourses.map(course => (
                      <option key={course.code} value={course.code}>
                        {course.code} - {course.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Exam Type
                  </label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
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
              </div>

              {examType !== 'external' ? (
                <div>
                  <h3 style={{ fontSize: '16px', marginBottom: '16px', color: '#666' }}>
                    Mid Exam Marks (Max: T1=14, T2=3, T3=3, T4=20, T5=20 each)
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>T1 (14)</label>
                      <input
                        type="number"
                        min="0"
                        max="14"
                        value={marksData.t1}
                        onChange={(e) => handleMarksChange('t1', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>T2 (3)</label>
                      <input
                        type="number"
                        min="0"
                        max="3"
                        value={marksData.t2}
                        onChange={(e) => handleMarksChange('t2', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>T3 (3)</label>
                      <input
                        type="number"
                        min="0"
                        max="3"
                        value={marksData.t3}
                        onChange={(e) => handleMarksChange('t3', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>T4 (20)</label>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={marksData.t4}
                        onChange={(e) => handleMarksChange('t4', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>T5-1 (20)</label>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={marksData.t5_1}
                        onChange={(e) => handleMarksChange('t5_1', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid #ddd',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>T5-2 (20)</label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={marksData.t5_2}
                      onChange={(e) => handleMarksChange('t5_2', e.target.value)}
                      style={{
                        width: '200px',
                        padding: '10px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    External Marks (Max: 100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={marksData.external}
                    onChange={(e) => handleMarksChange('external', e.target.value)}
                    style={{
                      width: '200px',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #ddd',
                      fontSize: '14px'
                    }}
                  />
                </div>
              )}

              <button
                onClick={submitMarks}
                style={{
                  padding: '12px 32px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#667eea',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseOver={(e) => e.target.style.background = '#5568d3'}
                onMouseOut={(e) => e.target.style.background = '#667eea'}
              >
                Submit Marks
              </button>
            </div>
          )}

          {/* Demo Papers Tab */}
          {activeTab === "demopapers" && (
            <div style={{
              background: '#fff',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <h2 style={{ marginBottom: '24px', color: '#333' }}>📑 Upload Demo Papers & Study Materials</h2>
              
              {/* Upload Form */}
              <div style={{
                background: '#f8f9fa',
                padding: '24px',
                borderRadius: '12px',
                marginBottom: '32px'
              }}>
                <h3 style={{ marginBottom: '16px', color: '#555' }}>Upload New Material</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                      Title *
                    </label>
                    <input
                      type="text"
                      value={paperTitle}
                      onChange={(e) => setPaperTitle(e.target.value)}
                      placeholder="e.g., Mid-1 Model Paper"
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                      Subject *
                    </label>
                    <input
                      type="text"
                      value={paperSubject}
                      onChange={(e) => setPaperSubject(e.target.value)}
                      placeholder="e.g., Data Structures"
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Type
                  </label>
                  <select
                    value={paperType}
                    onChange={(e) => setPaperType(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #ddd',
                      fontSize: '14px'
                    }}
                  >
                    <option value="Mid Exam">Mid Exam</option>
                    <option value="Final Exam">Final Exam</option>
                    <option value="Assignment">Assignment</option>
                    <option value="Study Material">Study Material</option>
                    <option value="Practice Questions">Practice Questions</option>
                  </select>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    File *
                  </label>
                  <input
                    type="file"
                    onChange={(e) => setPaperFile(e.target.files[0])}
                    accept=".pdf,.doc,.docx"
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #ddd',
                      fontSize: '14px'
                    }}
                  />
                  <small style={{ color: '#666', fontSize: '12px' }}>
                    Supported formats: PDF, DOC, DOCX (Max 5MB recommended)
                  </small>
                </div>

                <button
                  onClick={handleUploadPaper}
                  style={{
                    padding: '12px 32px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#4caf50',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '16px',
                    cursor: 'pointer',
                    transition: 'all 0.3s'
                  }}
                  onMouseOver={(e) => e.target.style.background = '#45a049'}
                  onMouseOut={(e) => e.target.style.background = '#4caf50'}
                >
                  📤 Upload Material
                </button>
              </div>

              {/* Uploaded Papers List */}
              <div>
                <h3 style={{ marginBottom: '16px', color: '#555' }}>
                  Uploaded Materials ({demoPapers.length})
                </h3>
                
                {demoPapers.length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    padding: '40px',
                    color: '#999',
                    background: '#f8f9fa',
                    borderRadius: '12px'
                  }}>
                    <p style={{ fontSize: '18px', marginBottom: '8px' }}>📭 No materials uploaded yet</p>
                    <p style={{ fontSize: '14px' }}>Upload your first demo paper or study material above</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '16px' }}>
                    {demoPapers.map((paper) => (
                      <div
                        key={paper.id}
                        style={{
                          background: '#f8f9fa',
                          padding: '20px',
                          borderRadius: '12px',
                          border: '1px solid #e0e0e0',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <h4 style={{ margin: '0 0 8px 0', color: '#333', fontSize: '16px' }}>
                            📄 {paper.title}
                          </h4>
                          <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#666' }}>
                            <span><strong>Subject:</strong> {paper.subject}</span>
                            <span><strong>Type:</strong> {paper.type}</span>
                            <span><strong>Uploaded:</strong> {paper.uploadDate}</span>
                            <span><strong>By:</strong> {paper.uploadedBy}</span>
                            {paper.fileSize && <span><strong>Size:</strong> {paper.fileSize}</span>}
                          </div>
                          {paper.fileName && paper.fileName !== "No file selected" && (
                            <div style={{ marginTop: '8px', fontSize: '12px', color: '#888' }}>
                              📎 {paper.fileName}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeletePaper(paper.id)}
                          style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#f44336',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '14px',
                            cursor: 'pointer',
                            transition: 'all 0.3s'
                          }}
                          onMouseOver={(e) => e.target.style.background = '#d32f2f'}
                          onMouseOut={(e) => e.target.style.background = '#f44336'}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
