import React from "react";

const COLORS = ["#003c8f", "#1e63d1", "#78a7f3", "#d72638"];

export default function Chart({ data, title }) {
  return (
    <div style={{ background: "#fff", padding: 20, borderRadius: 12, boxShadow: "0 4px 10px rgba(0,0,0,0.08)" }}>
      <h3 style={{ color: "#003c8f", marginBottom: 16 }}>{title}</h3>
      <div style={{ width: "100%", height: 250, display: "flex", justifyContent: "space-around", alignItems: "center" }}>
        {data.map((item, index) => (
          <div key={index} style={{ textAlign: "center" }}>
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                background: COLORS[index % COLORS.length],
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: 24,
                fontWeight: "bold",
                margin: "0 auto 8px"
              }}
            >
              {item.value}%
            </div>
            <div style={{ fontWeight: "600", color: "#333" }}>Grade {item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
