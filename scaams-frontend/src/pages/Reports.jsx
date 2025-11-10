import React from "react";
import { useData } from "../context/DataContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

export default function Reports() {
  const { students, marks, attendance } = useData();

  return (
    <div className="sc-shell">
      <Navbar />
      <div className="sc-main">
        <Sidebar />
        <main className="sc-content">
          <h1>Reports</h1>
          <p>Quick stats and export options (demo)</p>

          <section>
            <h3>Student Count</h3>
            <p>{students.length}</p>
          </section>

          <section style={{ marginTop: 12 }}>
            <h3>Export (CSV)</h3>
            <button onClick={() => {
              // demo: export student list
              const header = "RegNo,Name,Branch,Email\n";
              const rows = students.map(s => `${s.regNo},${s.name},${s.branch},${s.email}`).join("\n");
              const blob = new Blob([header + rows], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `students_${new Date().toISOString().slice(0,10)}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            }}>Export Students CSV</button>
          </section>
        </main>
      </div>
    </div>
  );
}
