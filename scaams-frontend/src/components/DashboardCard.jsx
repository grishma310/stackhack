import React from "react";

export default function DashboardCard({ title, value }) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: "12px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
        padding: "18px 22px",
        flex: "1",
        minWidth: "200px",
        transition: "0.3s",
      }}
    >
      <h3 style={{ color: "#003c8f", fontSize: "16px", fontWeight: 600 }}>
        {title}
      </h3>
      <p style={{ fontSize: "24px", fontWeight: 700, color: "#1a1a1a" }}>
        {value}
      </p>
    </div>
  );
}
