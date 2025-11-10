// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext();

// Mock users database - NO BACKEND NEEDED!
const mockUsers = {
  // Students - use registration number as identifier
  '231fa04d37': { _id: '1', name: 'Aarav Patel', email: '231fa04d37@gmail.com', regNo: '231FA04D37', role: 'student', branch: 'CSE', semester: '5' },
  '231fa04d84': { _id: '2', name: 'Diya Reddy', email: '231fa04d84@gmail.com', regNo: '231FA04D84', role: 'student', branch: 'CSE', semester: '5' },
  '231fa04d01': { _id: '3', name: 'Arjun Singh', email: '231fa04d01@gmail.com', regNo: '231FA04D01', role: 'student', branch: 'CSE', semester: '5' },
  '231fa04d15': { _id: '4', name: 'Ananya Iyer', email: '231fa04d15@gmail.com', regNo: '231FA04D15', role: 'student', branch: 'CSE', semester: '5' },
  '231fa04d22': { _id: '5', name: 'Rohan Gupta', email: '231fa04d22@gmail.com', regNo: '231FA04D22', role: 'student', branch: 'CSE', semester: '5' },
  // Faculty - use faculty ID as identifier
  'faculty1': { _id: '6', name: 'Dr. Rajesh Kumar', email: 'faculty1@vignan.edu', facultyId: 'FAC001', role: 'teacher', department: 'CSE' },
  'fac001': { _id: '7', name: 'Prof. Priya Sharma', email: 'fac001@vignan.edu', facultyId: 'FAC001', role: 'teacher', department: 'CSE' },
  // Admin - use admin as identifier
  'admin': { _id: '8', name: 'Admin User', email: 'admin@vignan.edu', role: 'admin' }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check local storage for user data on initial load
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Error parsing stored user:', e);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (identifier, password, role) => {
    try {
      setError(null);
      setLoading(true);
      
      console.log('AuthContext login called with:', { identifier, role });
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Find user by identifier (case-insensitive)
      const key = identifier.toLowerCase();
      const foundUser = mockUsers[key];
      
      if (!foundUser) {
        throw new Error("Invalid credentials. User not found.");
      }
      
      // Check if role matches
      if (role === 'faculty' && foundUser.role !== 'teacher') {
        throw new Error("Invalid credentials. Role mismatch.");
      }
      
      if (role === 'student' && foundUser.role !== 'student') {
        throw new Error("Invalid credentials. Role mismatch.");
      }
      
      if (role === 'admin' && foundUser.role !== 'admin') {
        throw new Error("Invalid credentials. Role mismatch.");
      }
      
      // Accept any password for demo (password validation is in Login component)
      // In production, you would verify the password here
      
      const userData = {
        ...foundUser,
        token: 'mock-jwt-token-' + Date.now()
      };
      
      console.log('Login successful, user:', userData);
      
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", userData.token);
      
      return userData;
    } catch (err) {
      console.error('AuthContext login error:', err);
      const errorMessage = err.message || "An error occurred during login";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setError(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }, []);

  const value = {
    user,
    login,
    logout,
    loading,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
