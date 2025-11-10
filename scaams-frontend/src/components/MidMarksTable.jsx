import React from "react";

export default function MidMarksTable({ marks }) {
  return (
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        background: "#fff",
        borderRadius: "10px",
        overflow: "hidden",
      }}
    >
      <thead style={{ background: "#003c8f", color: "white" }}>
        <tr>
          <th style={{ padding: 10 }}>Subject</th>
          <th style={{ padding: 10 }}>Marks</th>
        </tr>
      </thead>
      <tbody>
        {Object.entries(marks).map(([subject, mark]) => (
          <tr key={subject}>
            <td style={{ padding: 10, borderBottom: "1px solid #eaeaea" }}>
              {subject}
            </td>
            <td style={{ padding: 10, borderBottom: "1px solid #eaeaea" }}>
              {mark}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
