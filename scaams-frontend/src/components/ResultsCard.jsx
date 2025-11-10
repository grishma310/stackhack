import React from "react";

export default function ResultsCard({ title, value, color }) {
  return (
    <div
      style={{
        background: color || "#ffffff",
        borderRadius: "10px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        padding: "16px 20px",
        textAlign: "center",
        color: "#003c8f",
        fontWeight: 600,
      }}
    >
      <h4 style={{ margin: 0 }}>{title}</h4>
      <p style={{ fontSize: "20px", marginTop: 6 }}>{value}</p>
    </div>
  );
}
