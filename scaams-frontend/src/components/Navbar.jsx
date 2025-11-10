import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../components/styles/Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sc-navbar" style={{
      background: 'linear-gradient(135deg, #003c8f 0%, #005cbf 100%)',
      borderBottom: '3px solid #FFD700',
      padding: '12px 32px',
      boxShadow: '0 4px 12px rgba(0, 60, 143, 0.2)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <div className="sc-navbar-left" style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
        <img 
          src="/src/assets/college-logo.png" 
          alt="Vignan University" 
          className="sc-logo" 
          style={{ height: '55px', filter: 'brightness(1.1)' }}
        />
        <div>
          <div className="sc-title" style={{
            fontSize: '22px',
            fontWeight: '700',
            color: '#ffffff',
            textShadow: '0 2px 4px rgba(0,0,0,0.2)',
            marginBottom: '2px'
          }}>
            Vignan's Institute of Information Technology
          </div>
          <div style={{
            fontSize: '13px',
            color: '#FFD700',
            fontWeight: '600',
            letterSpacing: '0.5px'
          }}>
            Smart Campus Attendance & Assessment Management System
          </div>
        </div>
      </div>

      <div className="sc-navbar-right" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div className="sc-user" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="sc-user-info" style={{ textAlign: 'right' }}>
            <div className="sc-username" style={{
              fontSize: '15px',
              fontWeight: '600',
              color: '#ffffff',
              marginBottom: '2px'
            }}>
              {user?.name || "Guest"}
            </div>
            <div className="sc-role" style={{
              fontSize: '12px',
              color: '#FFD700',
              fontWeight: '500',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              {user?.role || "-"}
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="sc-logout"
            style={{
              background: '#dc3545',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 20px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              boxShadow: '0 2px 8px rgba(220, 53, 69, 0.3)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#c82333';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 4px 12px rgba(220, 53, 69, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#dc3545';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 2px 8px rgba(220, 53, 69, 0.3)';
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
