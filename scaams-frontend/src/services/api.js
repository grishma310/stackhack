/**
 * Real API Service for SCAAMS Backend
 * Connects to Express + MongoDB + JWT backend
 */

const API_BASE_URL = 'http://localhost:5000';

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

// Helper function to handle API responses
const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    // Check if token is expired
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    throw new Error(data.error || data.message || 'API request failed');
  }
  
  return data;
};

// ==================== AUTHENTICATION APIs ====================

export const authAPI = {
  /**
   * Login user
   * @param {string} identifier - Email, regNo, or facultyId
   * @param {string} password - User password
   * @param {string} role - User role (student, teacher, admin)
   */
  login: async (identifier, password, role) => {
    try {
      let loginData = { password };
      
      // Determine login method based on role
      if (role === 'student') {
        loginData.regNo = identifier.toUpperCase();
      } else if (role === 'faculty' || role === 'teacher') {
        loginData.facultyId = identifier.toUpperCase();
      } else if (role === 'admin') {
        loginData.email = identifier.toLowerCase();
      }

      console.log('Login attempt:', { role, identifier, loginData });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const data = await handleResponse(response);
      
      // Store token and user data
      if (data.success && data.data.token) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data));
      }
      
      return data;
    } catch (error) {
      console.error('Login error:', error);
      // Provide more specific error messages
      if (error.name === 'AbortError') {
        throw new Error('Request timeout. Please check if backend is running on http://localhost:5000');
      }
      if (error.message === 'Failed to fetch' || error.message.includes('fetch')) {
        // Test if backend is reachable
        try {
          await fetch(`${API_BASE_URL}/api/auth/login`, { method: 'OPTIONS' });
        } catch {
          throw new Error('Cannot connect to backend server at http://localhost:5000. Please ensure it is running.');
        }
      }
      throw error;
    }
  },

  /**
   * Get current user details
   */
  getMe: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Get user error:', error);
      throw error;
    }
  },

  /**
   * Logout user
   */
  logout: async () => {
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
  },

  /**
   * Check if token is valid
   */
  verifyToken: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return false;

      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      return response.ok;
    } catch (error) {
      return false;
    }
  }
};

// ==================== STUDENT APIs ====================

export const studentAPI = {
  /**
   * Get all students (Admin/Faculty only)
   */
  getAllStudents: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/students`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Get students error:', error);
      if (error.message === 'Failed to fetch') {
        throw new Error('Cannot connect to server. Please ensure the backend is running.');
      }
      throw error;
    }
  },

  /**
   * Get student by registration number
   * @param {string} regNo - Student registration number
   */
  getStudentByRegNo: async (regNo) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/students/${regNo.toUpperCase()}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Get student error:', error);
      if (error.message === 'Failed to fetch') {
        throw new Error('Cannot connect to server. Please ensure the backend is running.');
      }
      throw error;
    }
  },

  /**
   * Get student details with attendance and grades
   * @param {string} regNo - Student registration number
   */
  getStudentDetails: async (regNo) => {
    try {
      // Fetch student info
      const studentResponse = await fetch(`${API_BASE_URL}/api/students/${regNo.toUpperCase()}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });
      const studentData = await handleResponse(studentResponse);

      // Fetch attendance
      const attendanceResponse = await fetch(`${API_BASE_URL}/api/attendance?studentRegNo=${regNo.toUpperCase()}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });
      const attendanceData = await handleResponse(attendanceResponse);

      // Fetch grades
      const gradesResponse = await fetch(`${API_BASE_URL}/api/grades?studentRegNo=${regNo.toUpperCase()}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });
      const gradesData = await handleResponse(gradesResponse);

      return {
        student: studentData.data,
        attendance: attendanceData.data || [],
        grades: gradesData.data || []
      };
    } catch (error) {
      console.error('Get student details error:', error);
      if (error.message === 'Failed to fetch') {
        throw new Error('Cannot connect to server. Please ensure the backend is running.');
      }
      throw error;
    }
  }
};

// ==================== ATTENDANCE APIs ====================

export const attendanceAPI = {
  /**
   * Get attendance by student registration number
   * @param {string} regNo - Student registration number
   */
  getAttendanceByRegNo: async (regNo) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/attendance?studentRegNo=${regNo.toUpperCase()}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Get attendance error:', error);
      throw error;
    }
  },

  /**
   * Get attendance percentage
   * @param {string} regNo - Student registration number
   * @param {string} courseCode - Course code
   */
  getAttendancePercentage: async (regNo, courseCode) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/attendance/percentage/${regNo.toUpperCase()}/${courseCode}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      );

      return await handleResponse(response);
    } catch (error) {
      console.error('Get attendance percentage error:', error);
      throw error;
    }
  },

  /**
   * Mark attendance for a student
   * @param {Object} attendanceData - { studentRegNo, courseCode, date, status }
   */
  markAttendance: async (attendanceData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/attendance`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(attendanceData)
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Mark attendance error:', error);
      if (error.message === 'Failed to fetch') {
        throw new Error('Cannot connect to server. Please ensure the backend is running.');
      }
      throw error;
    }
  },

  /**
   * Mark bulk attendance
   * @param {Object} bulkData - { courseCode, date, attendanceRecords: [{studentRegNo, status}] }
   */
  markBulkAttendance: async (bulkData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/attendance/bulk`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(bulkData)
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Mark bulk attendance error:', error);
      throw error;
    }
  }
};

// ==================== MARKS/GRADES APIs ====================

export const marksAPI = {
  /**
   * Get grades by student registration number
   * @param {string} regNo - Student registration number
   */
  getGradesByRegNo: async (regNo) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/grades?studentRegNo=${regNo.toUpperCase()}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Get grades error:', error);
      throw error;
    }
  },

  /**
   * Post marks for a student
   * @param {Object} marksData - { studentRegNo, courseCode, examType, marks }
   */
  postMarks: async (marksData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/grades`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(marksData)
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Post marks error:', error);
      if (error.message === 'Failed to fetch') {
        throw new Error('Cannot connect to server. Please ensure the backend is running.');
      }
      throw error;
    }
  },

  /**
   * Get student report
   * @param {string} regNo - Student registration number
   */
  getStudentReport: async (regNo) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/grades/report/${regNo.toUpperCase()}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Get student report error:', error);
      throw error;
    }
  }
};

// ==================== COURSES APIs ====================

export const coursesAPI = {
  /**
   * Get all courses
   */
  getAllCourses: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/courses`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Get courses error:', error);
      throw error;
    }
  },

  /**
   * Get courses by branch
   * @param {string} branch - Branch name
   */
  getCoursesByBranch: async (branch) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/courses?branch=${branch}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      return await handleResponse(response);
    } catch (error) {
      console.error('Get courses by branch error:', error);
      throw error;
    }
  }
};

// Export all APIs
export default {
  auth: authAPI,
  students: studentAPI,
  attendance: attendanceAPI,
  marks: marksAPI,
  courses: coursesAPI
};
