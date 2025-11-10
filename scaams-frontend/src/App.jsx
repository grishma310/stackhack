import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import Attendance from "./pages/Attendance";
import FacultyAttendance from "./pages/FacultyAttendance";
import Marks from "./pages/Marks";
import Reports from "./pages/Reports";
import StudentResults from "./pages/StudentResults";
import StudentAttendance from "./pages/StudentAttendance";
import StudentDemoPapers from "./pages/StudentDemoPapers";
import FacultyMarksEntry from "./pages/FacultyMarksEntry";
import TokenVerifier from "./components/TokenVerifier";
import { useAuth } from "./context/AuthContext";

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  
  // Show loading while checking authentication
  if (loading) {
    return (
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
    );
  }
  
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
}

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "admin") return <Navigate to="/admin-dashboard" replace />;
  if (user.role === "faculty" || user.role === "teacher") return <Navigate to="/faculty-dashboard" replace />;
  return <Navigate to="/student-dashboard" replace />;
}

export default function App() {
  return (
    <Router>
      <TokenVerifier />
      <div className="app-container">
        <Routes>
            {/* Public Route */}
            <Route path="/login" element={<Login />} />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <PrivateRoute roles={["admin"]}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin-dashboard"
              element={
                <PrivateRoute roles={["admin"]}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <PrivateRoute roles={["admin"]}>
                  <Reports />
                </PrivateRoute>
              }
            />

            {/* Faculty Routes */}
            <Route
              path="/faculty"
              element={
                <PrivateRoute roles={["faculty", "teacher"]}>
                  <FacultyDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/faculty-dashboard"
              element={
                <PrivateRoute roles={["faculty", "teacher"]}>
                  <FacultyDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/faculty/attendance"
              element={
                <PrivateRoute roles={["faculty", "teacher"]}>
                  <FacultyAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="/faculty/marks-entry"
              element={
                <PrivateRoute roles={["faculty", "teacher"]}>
                  <FacultyMarksEntry />
                </PrivateRoute>
              }
            />

            {/* Student Routes */}
            <Route
              path="/student"
              element={
                <PrivateRoute roles={["student"]}>
                  <StudentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/student-dashboard"
              element={
                <PrivateRoute roles={["student"]}>
                  <StudentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/results"
              element={
                <PrivateRoute roles={["student"]}>
                  <StudentResults />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/attendance"
              element={
                <PrivateRoute roles={["student"]}>
                  <StudentAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/marks"
              element={
                <PrivateRoute roles={["student"]}>
                  <Marks />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/demo-papers"
              element={
                <PrivateRoute roles={["student"]}>
                  <StudentDemoPapers />
                </PrivateRoute>
              }
            />

            {/* Default Redirect */}
            <Route path="/" element={<RoleRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
      </div>
    </Router>
  );
}
