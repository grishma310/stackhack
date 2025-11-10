import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user } = useAuth();
  const role = user?.role;

  const menu = role === "admin"
    ? [
        { to: "/admin-dashboard", label: "Dashboard", icon: "📊" },
        { to: "/admin/reports", label: "Reports", icon: "📈" },
      ]
    : (role === "faculty" || role === "teacher")
    ? [
        { to: "/faculty-dashboard", label: "Dashboard", icon: "📊" },
        { to: "/faculty/attendance", label: "Attendance", icon: "✅" },
        { to: "/faculty/marks-entry", label: "Marks Entry", icon: "📝" },
      ]
    : [
        { to: "/student-dashboard", label: "Dashboard", icon: "📊" },
        { to: "/student/results", label: "Results", icon: "📄" },
        { to: "/student/attendance", label: "Attendance", icon: "📅" },
        { to: "/student/marks", label: "Marks", icon: "📚" },
        { to: "/student/demo-papers", label: "Demo Papers", icon: "📑" },
      ];

  return (
    <aside 
      className="sc-sidebar"
      style={{
        width: '240px',
        background: 'linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%)',
        padding: '20px 0',
        boxShadow: '2px 0 10px rgba(0, 0, 0, 0.1)',
        minHeight: 'calc(100vh - 80px)',
        position: 'relative',
      }}
    >
      <nav>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {menu.map((m) => (
            <li key={m.to} style={{ margin: '4px 0' }}>
              <NavLink 
                to={m.to}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 20px',
                  textDecoration: 'none',
                  color: isActive ? '#ffffff' : '#495057',
                  background: isActive 
                    ? 'linear-gradient(135deg, #003c8f 0%, #005cbf 100%)' 
                    : 'transparent',
                  borderLeft: isActive ? '4px solid #FFD700' : '4px solid transparent',
                  fontWeight: isActive ? '600' : '500',
                  fontSize: '15px',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                })}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)';
                    e.currentTarget.style.color = '#003c8f';
                    e.currentTarget.style.paddingLeft = '28px';
                    e.currentTarget.style.borderLeft = '4px solid #003c8f';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#495057';
                    e.currentTarget.style.paddingLeft = '20px';
                    e.currentTarget.style.borderLeft = '4px solid transparent';
                  }
                }}
              >
                <span style={{ fontSize: '20px' }}>{m.icon}</span>
                <span>{m.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* User Info Section at Bottom */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '0',
        right: '0',
        padding: '16px 20px',
        background: 'rgba(0, 60, 143, 0.05)',
        borderTop: '2px solid #003c8f',
      }}>
        <div style={{ fontSize: '12px', color: '#6c757d', marginBottom: '4px' }}>
          Logged in as
        </div>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#003c8f' }}>
          {user?.name || 'User'}
        </div>
        <div style={{ fontSize: '11px', color: '#6c757d', textTransform: 'uppercase', marginTop: '4px' }}>
          {role || 'Student'}
        </div>
      </div>
    </aside>
  );
}
