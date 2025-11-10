/**
 * Mock API Service
 * Simulates backend API calls with localStorage persistence
 * Can be easily replaced with real API endpoints later
 */

const USE_MOCK = true; // Set to false when connecting to real backend
const API_BASE_URL = 'http://localhost:5000/api';

// Simulated API delay (to mimic network requests)
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API Response wrapper
const mockResponse = async (data, success = true, message = '') => {
  await delay(300); // Simulate network delay
  return {
    success,
    data,
    message,
    timestamp: new Date().toISOString()
  };
};

// ==================== AUTHENTICATION APIs ====================

export const authAPI = {
  /**
   * Login user
   * @param {string} regNo - Registration number or faculty ID
   * @param {string} password - User password
   */
  login: async (regNo, password) => {
    if (USE_MOCK) {
      const users = JSON.parse(localStorage.getItem('scaams_users') || '[]');
      const user = users.find(u => 
        u.regNo.toLowerCase() === regNo.toLowerCase() && u.password === password
      );
      
      if (user) {
        const { password: _, ...userWithoutPassword } = user;
        localStorage.setItem('scaams_currentUser', JSON.stringify(userWithoutPassword));
        return mockResponse(userWithoutPassword, true, 'Login successful');
      }
      return mockResponse(null, false, 'Invalid credentials');
    }
    
    // Real API call (when USE_MOCK = false)
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ regNo, password })
    });
    return response.json();
  },

  /**
   * Logout user
   */
  logout: async () => {
    if (USE_MOCK) {
      localStorage.removeItem('scaams_currentUser');
      return mockResponse(null, true, 'Logged out successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST'
    });
    return response.json();
  },

  /**
   * Get current user
   */
  getCurrentUser: async () => {
    if (USE_MOCK) {
      const user = JSON.parse(localStorage.getItem('scaams_currentUser') || 'null');
      return mockResponse(user, !!user, user ? 'User found' : 'No user logged in');
    }
    
    const response = await fetch(`${API_BASE_URL}/auth/me`);
    return response.json();
  }
};

// ==================== STUDENT APIs ====================

export const studentAPI = {
  /**
   * Get all students (Admin/Faculty only)
   */
  getAllStudents: async () => {
    if (USE_MOCK) {
      const students = JSON.parse(localStorage.getItem('scaams_students') || '[]');
      return mockResponse(students, true, 'Students fetched successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/students`);
    return response.json();
  },

  /**
   * Get student by registration number
   * @param {string} regNo - Student registration number
   */
  getStudentByRegNo: async (regNo) => {
    if (USE_MOCK) {
      const students = JSON.parse(localStorage.getItem('scaams_students') || '[]');
      const student = students.find(s => s.regNo.toLowerCase() === regNo.toLowerCase());
      return mockResponse(student, !!student, student ? 'Student found' : 'Student not found');
    }
    
    const response = await fetch(`${API_BASE_URL}/students/${regNo}`);
    return response.json();
  },

  /**
   * Get students by branch
   * @param {string} branch - Branch name (CSE, ECE, etc.)
   */
  getStudentsByBranch: async (branch) => {
    if (USE_MOCK) {
      const students = JSON.parse(localStorage.getItem('scaams_students') || '[]');
      const filtered = students.filter(s => s.branch === branch);
      return mockResponse(filtered, true, `${filtered.length} students found`);
    }
    
    const response = await fetch(`${API_BASE_URL}/students/branch/${branch}`);
    return response.json();
  },

  /**
   * Add new student (Admin only)
   * @param {Object} studentData - Student information
   */
  addStudent: async (studentData) => {
    if (USE_MOCK) {
      const students = JSON.parse(localStorage.getItem('scaams_students') || '[]');
      const newStudent = {
        ...studentData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      };
      students.push(newStudent);
      localStorage.setItem('scaams_students', JSON.stringify(students));
      return mockResponse(newStudent, true, 'Student added successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentData)
    });
    return response.json();
  }
};

// ==================== MARKS APIs ====================

export const marksAPI = {
  /**
   * Get marks by registration number
   * @param {string} regNo - Student registration number
   */
  getMarksByRegNo: async (regNo) => {
    if (USE_MOCK) {
      const marks = JSON.parse(localStorage.getItem('scaams_marks') || '{}');
      const studentMarks = marks[regNo] || {};
      
      // Convert to array format for student dashboard
      const marksArray = [];
      Object.keys(studentMarks).forEach(courseCode => {
        Object.keys(studentMarks[courseCode]).forEach(examType => {
          marksArray.push({
            courseCode,
            examType,
            ...studentMarks[courseCode][examType]
          });
        });
      });
      
      return mockResponse(marksArray, true, 'Marks fetched successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/marks/${regNo}`);
    return response.json();
  },

  /**
   * Get grades by registration number (alias for getMarksByRegNo)
   * @param {string} regNo - Student registration number
   */
  getGradesByRegNo: async (regNo) => {
    return marksAPI.getMarksByRegNo(regNo);
  },

  /**
   * Post marks for a student
   * @param {string} regNo - Student registration number
   * @param {string} subjectCode - Subject code
   * @param {string} examType - 'mid1', 'mid2', or 'external'
   * @param {Object} marksData - Marks data (t1, t2, t3, t4, t5, etc.)
   */
  postMarks: async (regNo, subjectCode, examType, marksData) => {
    if (USE_MOCK) {
      const marks = JSON.parse(localStorage.getItem('scaams_marks') || '{}');
      
      if (!marks[regNo]) marks[regNo] = {};
      if (!marks[regNo][subjectCode]) marks[regNo][subjectCode] = {};
      
      marks[regNo][subjectCode][examType] = {
        ...marksData,
        updatedAt: new Date().toISOString()
      };
      
      localStorage.setItem('scaams_marks', JSON.stringify(marks));
      return mockResponse(marks[regNo][subjectCode], true, 'Marks posted successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/marks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ regNo, subjectCode, examType, marksData })
    });
    return response.json();
  },

  /**
   * Get marks by subject and exam type (Faculty view)
   * @param {string} subjectCode - Subject code
   * @param {string} examType - 'mid1', 'mid2', or 'external'
   */
  getMarksBySubject: async (subjectCode, examType) => {
    if (USE_MOCK) {
      const marks = JSON.parse(localStorage.getItem('scaams_marks') || '{}');
      const result = [];
      
      Object.keys(marks).forEach(regNo => {
        if (marks[regNo][subjectCode] && marks[regNo][subjectCode][examType]) {
          result.push({
            regNo,
            marks: marks[regNo][subjectCode][examType]
          });
        }
      });
      
      return mockResponse(result, true, `${result.length} records found`);
    }
    
    const response = await fetch(`${API_BASE_URL}/marks/subject/${subjectCode}/${examType}`);
    return response.json();
  }
};

// ==================== ATTENDANCE APIs ====================

export const attendanceAPI = {
  /**
   * Get attendance by registration number
   * @param {string} regNo - Student registration number
   */
  getAttendanceByRegNo: async (regNo) => {
    if (USE_MOCK) {
      const attendance = JSON.parse(localStorage.getItem('scaams_attendance') || '{}');
      const studentAttendance = attendance[regNo] || {};
      return mockResponse(studentAttendance, true, 'Attendance fetched successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/attendance/${regNo}`);
    return response.json();
  },

  /**
   * Post attendance for a student
   * @param {string} regNo - Student registration number
   * @param {string} subjectCode - Subject code
   * @param {number} percentage - Attendance percentage
   */
  postAttendance: async (regNo, subjectCode, percentage) => {
    if (USE_MOCK) {
      const attendance = JSON.parse(localStorage.getItem('scaams_attendance') || '{}');
      
      if (!attendance[regNo]) attendance[regNo] = {};
      attendance[regNo][subjectCode] = percentage;
      
      localStorage.setItem('scaams_attendance', JSON.stringify(attendance));
      return mockResponse(attendance[regNo], true, 'Attendance updated successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ regNo, subjectCode, percentage })
    });
    return response.json();
  },

  /**
   * Mark attendance for multiple students
   * @param {string} subjectCode - Subject code
   * @param {Array} attendanceRecords - Array of {regNo, present: boolean}
   */
  markBulkAttendance: async (subjectCode, attendanceRecords) => {
    if (USE_MOCK) {
      const attendance = JSON.parse(localStorage.getItem('scaams_attendance') || '{}');
      
      attendanceRecords.forEach(record => {
        if (!attendance[record.regNo]) attendance[record.regNo] = {};
        
        // Calculate new percentage (simplified - assumes 50 total classes)
        const currentPercent = attendance[record.regNo][subjectCode] || 0;
        const totalClasses = 50;
        const currentAttended = Math.round((currentPercent / 100) * totalClasses);
        const newAttended = record.present ? currentAttended + 1 : currentAttended;
        const newTotal = totalClasses + 1;
        const newPercent = Math.round((newAttended / newTotal) * 100);
        
        attendance[record.regNo][subjectCode] = newPercent;
      });
      
      localStorage.setItem('scaams_attendance', JSON.stringify(attendance));
      return mockResponse(attendanceRecords, true, 'Bulk attendance marked successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/attendance/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectCode, attendanceRecords })
    });
    return response.json();
  }
};

// ==================== FACULTY APIs ====================

export const facultyAPI = {
  /**
   * Get all faculty members
   */
  getAllFaculty: async () => {
    if (USE_MOCK) {
      const faculty = JSON.parse(localStorage.getItem('scaams_faculty') || '[]');
      return mockResponse(faculty, true, 'Faculty fetched successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/faculty`);
    return response.json();
  },

  /**
   * Get faculty by ID
   * @param {string} facultyId - Faculty ID
   */
  getFacultyById: async (facultyId) => {
    if (USE_MOCK) {
      const faculty = JSON.parse(localStorage.getItem('scaams_faculty') || '[]');
      const member = faculty.find(f => f.facultyId === facultyId);
      return mockResponse(member, !!member, member ? 'Faculty found' : 'Faculty not found');
    }
    
    const response = await fetch(`${API_BASE_URL}/faculty/${facultyId}`);
    return response.json();
  }
};

// ==================== SUBJECTS APIs ====================

export const subjectsAPI = {
  /**
   * Get subjects by branch
   * @param {string} branch - Branch name
   */
  getSubjectsByBranch: async (branch) => {
    if (USE_MOCK) {
      const subjects = JSON.parse(localStorage.getItem('scaams_subjects') || '{}');
      const branchSubjects = subjects[branch] || [];
      return mockResponse(branchSubjects, true, 'Subjects fetched successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/subjects/branch/${branch}`);
    return response.json();
  },

  /**
   * Get all subjects
   */
  getAllSubjects: async () => {
    if (USE_MOCK) {
      const subjects = JSON.parse(localStorage.getItem('scaams_subjects') || '{}');
      return mockResponse(subjects, true, 'All subjects fetched successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/subjects`);
    return response.json();
  },

  /**
   * Get all courses (alias for getAllSubjects for compatibility)
   */
  getAllCourses: async () => {
    if (USE_MOCK) {
      // Return mock course data
      const mockCourses = [
        { courseCode: 'CS501', courseName: 'Data Structures', branch: 'CSE', semester: 5 },
        { courseCode: 'CS502', courseName: 'Algorithms', branch: 'CSE', semester: 5 },
        { courseCode: 'CS503', courseName: 'Database Systems', branch: 'CSE', semester: 5 },
        { courseCode: 'CS504', courseName: 'Operating Systems', branch: 'CSE', semester: 5 },
        { courseCode: 'CS505', courseName: 'Computer Networks', branch: 'CSE', semester: 5 }
      ];
      return mockResponse(mockCourses, true, 'Courses fetched successfully');
    }
    
    const response = await fetch(`${API_BASE_URL}/courses`);
    return response.json();
  }
};

// Initialize mock data if not exists
const initializeMockData = () => {
  if (USE_MOCK) {
    // Initialize students if not exists
    const students = JSON.parse(localStorage.getItem('scaams_students') || '[]');
    if (students.length === 0) {
      const mockStudents = [
        { _id: '1', name: 'Aarav Patel', email: '231fa04d37@gmail.com', regNo: '231FA04D37', role: 'student', branch: 'CSE', semester: '5', year: '3rd Year' },
        { _id: '2', name: 'Diya Reddy', email: '231fa04d84@gmail.com', regNo: '231FA04D84', role: 'student', branch: 'CSE', semester: '5', year: '3rd Year' },
        { _id: '3', name: 'Arjun Singh', email: '231fa04d01@gmail.com', regNo: '231FA04D01', role: 'student', branch: 'CSE', semester: '5', year: '3rd Year' },
        { _id: '4', name: 'Ananya Iyer', email: '231fa04d15@gmail.com', regNo: '231FA04D15', role: 'student', branch: 'CSE', semester: '5', year: '3rd Year' },
        { _id: '5', name: 'Rohan Gupta', email: '231fa04d22@gmail.com', regNo: '231FA04D22', role: 'student', branch: 'CSE', semester: '5', year: '3rd Year' }
      ];
      localStorage.setItem('scaams_students', JSON.stringify(mockStudents));
    }
  }
};

// Initialize data on module load
initializeMockData();

// Export all APIs
export default {
  auth: authAPI,
  students: studentAPI,
  marks: marksAPI,
  attendance: attendanceAPI,
  faculty: facultyAPI,
  subjects: subjectsAPI
};
