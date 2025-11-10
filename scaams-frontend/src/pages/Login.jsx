import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../pages/styles/Login.css";

export default function Login() {
  const [regNo, setRegNo] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("student");
  const [showReset, setShowReset] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordWarning, setPasswordWarning] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  // Password validation criteria
  const validatePassword = (pwd) => {
    const criteria = {
      minLength: pwd.length >= 8,
      hasLowerCase: /[a-z]/.test(pwd),
      hasNumber: /[0-9]/.test(pwd),
    };

    const failedCriteria = [];
    if (!criteria.minLength) failedCriteria.push("at least 8 characters");
    if (!criteria.hasLowerCase) failedCriteria.push("one lowercase letter");
    if (!criteria.hasNumber) failedCriteria.push("one number");

    return {
      isValid: Object.values(criteria).every(Boolean),
      failedCriteria,
    };
  };

  const handlePasswordChange = (e) => {
    const pwd = e.target.value;
    setPassword(pwd);
    
    if (pwd.length > 0) {
      const validation = validatePassword(pwd);
      if (!validation.isValid) {
        setPasswordWarning(
          `Password must contain: ${validation.failedCriteria.join(", ")}`
        );
      } else {
        setPasswordWarning("");
      }
    } else {
      setPasswordWarning("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!regNo || !password) {
        throw new Error("Please fill in all fields");
      }

      // Use regNo/ID directly for login
      const identifier = regNo || (role === "admin" ? "admin" : "");
      
      if (!identifier) {
        throw new Error("Please enter your ID");
      }
      
      console.log('Login attempt:', { identifier, password: '***', role });
      
      const user = await login(identifier, password, role);
      
      console.log('Login successful, user:', user);
      
      if (!user || !user.role) {
        throw new Error("Login failed. Please check your credentials.");
      }

      // Navigate based on the actual user role from the response
      const userRole = user.role;
      console.log('Navigating to dashboard for role:', userRole);
      
      if (userRole === "student") {
        navigate("/student-dashboard", { replace: true });
      } else if (userRole === "faculty" || userRole === "teacher") {
        navigate("/faculty-dashboard", { replace: true });
      } else if (userRole === "admin") {
        navigate("/admin-dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      const errorMsg = err.message || "An error occurred during login. Please try again.";
      setError(errorMsg);
      console.error("Login error details:", err);
      console.error("Error message:", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sc-login-page">
      <div className="sc-login-card">
        <img
          src="/src/assets/college-logo.png"
          alt="Vignan University Logo"
          className="sc-login-logo"
        />
        <h2>Smart Campus Portal</h2>
        <p className="sc-subtitle">Vignan's Institute of Information Technology</p>

        <div style={{ 
          background: "#e3f2fd", 
          padding: "12px", 
          borderRadius: "8px", 
          marginBottom: "16px",
          fontSize: "13px",
          border: "1px solid #90caf9"
        }}>
          <p style={{ margin: "0 0 8px 0", fontWeight: "600", color: "#1976d2" }}>📌 Demo Credentials</p>
          <p style={{ margin: "4px 0" }}>👤 Student: <strong>231fa04d37</strong>, <strong>231fa04d84</strong>, or any valid reg no.</p>
          <p style={{ margin: "4px 0" }}>👨‍🏫 Faculty: <strong>faculty1</strong></p>
          <p style={{ margin: "4px 0" }}>🔑 Admin: <strong>admin</strong></p>
          <p style={{ margin: "8px 0 0 0", fontSize: "12px", color: "#666" }}>
            Password: Any valid format (e.g., <strong>Test1234</strong>)
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admin</option>
          </select>

          <label>Registration / Faculty / Admin ID</label>
          <input
            type="text"
            value={regNo}
            onChange={(e) => setRegNo(e.target.value)}
            placeholder="Enter ID (optional)"
          />

          <label>Password</label>
          <div className="sc-password-field">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={handlePasswordChange}
              placeholder="Enter Password"
            />
            <span
              className="sc-toggle-pass"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁️"}
            </span>
          </div>

          {passwordWarning && (
            <p className="sc-warning-message" style={{ color: "#ff9800", fontSize: "12px", marginTop: "4px" }}>
              ⚠️ {passwordWarning}
            </p>
          )}

          

          {error && <p className="sc-error-message">{error}</p>}
          
          <button 
            type="submit" 
            className="sc-btn-login" 
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <p className="sc-forgot" onClick={() => setShowReset(true)}>
            Forgot Password?
          </p>
        </form>
      </div>

      {showReset && (
        <div className="sc-reset-overlay">
          <div className="sc-reset-modal">
            <h3>Password Reset Disabled for Demo</h3>
            <button
              type="button"
              className="sc-btn-cancel"
              onClick={() => setShowReset(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
