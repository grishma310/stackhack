import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./styles/Dashboard.css";

export default function StudentDemoPapers() {
  const { user } = useAuth();
  const [demoPapers, setDemoPapers] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("All");

  // Load demo papers from localStorage
  useEffect(() => {
    loadDemoPapers();
  }, []);

  const loadDemoPapers = () => {
    const storedPapers = localStorage.getItem('demo_papers');
    console.log('Loading demo papers:', storedPapers); // Debug log
    if (storedPapers) {
      try {
        const papers = JSON.parse(storedPapers);
        console.log('Parsed papers:', papers); // Debug log
        setDemoPapers(papers);
      } catch (error) {
        console.error('Error parsing demo papers:', error);
        setDemoPapers([]);
      }
    } else {
      console.log('No demo papers found in localStorage');
      setDemoPapers([]);
    }
  };

  // Get unique subjects
  const subjects = ["All", ...new Set(demoPapers.map(paper => paper.subject))];

  // Filter papers by subject
  const filteredPapers = selectedSubject === "All" 
    ? demoPapers 
    : demoPapers.filter(paper => paper.subject === selectedSubject);

  return (
    <div className="sc-shell">
      <Navbar />
      <div className="sc-main">
        <Sidebar />
        <main className="sc-content">
          <h1>Demo Papers & Study Materials</h1>
          <p>Download practice papers and study materials shared by your faculty</p>

          {/* Subject Filter and Refresh */}
          <div style={{ marginTop: 20, marginBottom: 20, display: "flex", gap: 12, alignItems: "flex-end" }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", marginBottom: 8, fontWeight: "600", color: "#333" }}>
                Filter by Subject
              </label>
              <select 
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                style={{
                  padding: "10px 16px",
                  borderRadius: 6,
                  border: "1px solid #ddd",
                  fontSize: 14,
                  width: "100%",
                  maxWidth: 300
                }}
              >
                {subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            <button
              onClick={loadDemoPapers}
              style={{
                padding: "10px 20px",
                background: "#003c8f",
                color: "white",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
                fontWeight: "500",
                fontSize: 14
              }}
            >
              🔄 Refresh
            </button>
          </div>

          {/* Demo Papers List */}
          {filteredPapers.length === 0 ? (
            <div style={{
              background: "#f5f5f5",
              padding: 40,
              borderRadius: 8,
              textAlign: "center",
              color: "#666"
            }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📄</div>
              <h3>No demo papers available yet</h3>
              <p>Your faculty will upload study materials here</p>
            </div>
          ) : (
            <div style={{
              background: "#fff",
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              overflow: "hidden"
            }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#003c8f", color: "white" }}>
                    <th style={{ padding: 12, textAlign: "left" }}>File Name</th>
                    <th style={{ padding: 12, textAlign: "left" }}>Subject</th>
                    <th style={{ padding: 12, textAlign: "left" }}>Upload Date</th>
                    <th style={{ padding: 12, textAlign: "left" }}>Size</th>
                    <th style={{ padding: 12, textAlign: "center" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPapers.map((paper) => (
                    <tr key={paper.id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 24 }}>📄</span>
                          <div>
                            <div style={{ fontWeight: "500" }}>{paper.title || paper.name}</div>
                            <div style={{ fontSize: 12, color: "#666" }}>
                              {paper.type || "Study Material"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: 12 }}>
                        <span style={{
                          padding: "4px 12px",
                          borderRadius: 4,
                          background: "#e3f2fd",
                          color: "#1976d2",
                          fontSize: 12,
                          fontWeight: "500"
                        }}>
                          {paper.subject}
                        </span>
                      </td>
                      <td style={{ padding: 12, color: "#666" }}>{paper.uploadDate}</td>
                      <td style={{ padding: 12, color: "#666" }}>
                        <span style={{ fontSize: 12, color: "#888" }}>
                          {paper.fileName && paper.fileName !== "No file selected" ? paper.fileName : "Demo"}
                        </span>
                      </td>
                      <td style={{ padding: 12, textAlign: "center" }}>
                        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                          {paper.fileData ? (
                            <>
                              <button
                                onClick={() => {
                                  // View file in new tab
                                  const newWindow = window.open();
                                  if (newWindow) {
                                    if (paper.fileType && paper.fileType.includes('pdf')) {
                                      newWindow.document.write(`
                                        <!DOCTYPE html>
                                        <html>
                                        <head>
                                          <title>${paper.title}</title>
                                          <style>
                                            body { margin: 0; padding: 0; }
                                            iframe { width: 100%; height: 100vh; border: none; }
                                          </style>
                                        </head>
                                        <body>
                                          <iframe src="${paper.fileData}" type="application/pdf"></iframe>
                                        </body>
                                        </html>
                                      `);
                                    } else {
                                      newWindow.location.href = paper.fileData;
                                    }
                                    newWindow.document.close();
                                  }
                                }}
                                style={{
                                  padding: "6px 16px",
                                  background: "#003c8f",
                                  color: "white",
                                  border: "none",
                                  borderRadius: 4,
                                  cursor: "pointer",
                                  fontSize: 13,
                                  fontWeight: "500"
                                }}
                              >
                                👁️ View
                              </button>
                              <button
                                onClick={() => {
                                  // Download file
                                  const link = document.createElement('a');
                                  link.href = paper.fileData;
                                  link.download = paper.fileName || paper.title;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                  
                                  // Show success notification
                                  const notification = document.createElement('div');
                                  notification.style.cssText = `
                                    position: fixed;
                                    top: 20px;
                                    right: 20px;
                                    background: #4caf50;
                                    color: white;
                                    padding: 16px 24px;
                                    border-radius: 8px;
                                    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                                    z-index: 10000;
                                    font-weight: 500;
                                  `;
                                  notification.textContent = `✓ ${paper.fileName || paper.title} downloaded!`;
                                  document.body.appendChild(notification);
                                  
                                  setTimeout(() => {
                                    notification.remove();
                                  }, 3000);
                                }}
                                style={{
                                  padding: "6px 16px",
                                  background: "#4caf50",
                                  color: "white",
                                  border: "none",
                                  borderRadius: 4,
                                  cursor: "pointer",
                                  fontSize: 13,
                                  fontWeight: "500"
                                }}
                              >
                                📥 Download
                              </button>
                            </>
                          ) : (
                            <span style={{
                              padding: "6px 16px",
                              background: "#e0e0e0",
                              color: "#666",
                              borderRadius: 4,
                              fontSize: 13,
                              fontWeight: "500"
                            }}>
                              No file
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Info Box */}
          <div style={{
            marginTop: 24,
            padding: 16,
            background: "#e3f2fd",
            borderRadius: 8,
            borderLeft: "4px solid #1976d2"
          }}>
            <h4 style={{ margin: 0, marginBottom: 8, color: "#1976d2" }}>📌 Note</h4>
            <p style={{ margin: 0, color: "#555", fontSize: 14 }}>
              These materials are uploaded by your faculty to help you prepare for exams. 
              You can view PDFs directly in your browser or download them for offline study. 
              Make sure to download and study them regularly.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
