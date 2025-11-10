import React, { useState, useEffect } from 'react';
import './styles/StudentResults.css';
import { useAuth } from '../context/AuthContext';
import { marksAPI, subjectsAPI as coursesAPI } from '../services/mockApi';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

export default function StudentResults() {
  const { user } = useAuth();
  const [marksData, setMarksData] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const regNo = user?.regno || user?.regNo;

  useEffect(() => {
    fetchMarksData();
  }, []);

  const fetchMarksData = async () => {
    try {
      setLoading(true);
      const [marksResponse, coursesResponse] = await Promise.all([
        marksAPI.getMarksByRegNo(regNo),
        coursesAPI.getAllCourses()
      ]);
      setMarksData(marksResponse.data || []);
      setCourses(coursesResponse.data || []);
    } catch (error) {
      console.error('Error fetching marks:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMarksForCourse = (courseCode, examType) => {
    const marks = marksData.find(
      m => m.courseCode === courseCode && m.examType === examType
    );
    return marks;
  };

  const calculateTotal = (mid) => {
    if (!mid) return 0;
    const t5Total = (mid.t5 || []).reduce((sum, val) => sum + val, 0);
    return (mid.t1 || 0) + (mid.t2 || 0) + (mid.t3 || 0) + (mid.t4 || 0) + t5Total;
  };

  const getCourseName = (courseCode) => {
    const course = courses.find(c => c.courseCode === courseCode);
    return course ? course.courseName : courseCode;
  };

  if (loading) {
    return (
      <div className="sc-shell">
        <Navbar />
        <div className="sc-main">
          <Sidebar />
          <main className="sc-content">
            <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
          </main>
        </div>
      </div>
    );
  }

  const renderT5Marks = (t5Marks) => {
    if (!t5Marks || !Array.isArray(t5Marks)) return '-';
    return t5Marks.map((mark, index) => (
      <span key={index} className="t5-mark">
        T5-{index + 1}: {mark}/20
      </span>
    ));
  };

  const renderMidTable = (examType, title) => {
    const coursesWithMarks = courses.filter(course => {
      const marks = getMarksForCourse(course.courseCode, examType);
      return marks && marks.mid;
    });

    if (coursesWithMarks.length === 0) {
      return (
        <div className="mid-section">
          <h3>{title}</h3>
          <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
            No marks available yet
          </p>
        </div>
      );
    }

    return (
      <div className="mid-section">
        <h3>{title}</h3>
        <div className="subjects-table">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>T1 (14)</th>
                <th>T2 (3)</th>
                <th>T3 (3)</th>
                <th>T4 (20)</th>
                <th>T5 Marks</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {coursesWithMarks.map((course, index) => {
                const marks = getMarksForCourse(course.courseCode, examType);
                const mid = marks?.mid;
                return (
                  <tr key={index}>
                    <td>{course.courseName}</td>
                    <td>{mid?.t1 || '-'}/14</td>
                    <td>{mid?.t2 || '-'}/3</td>
                    <td>{mid?.t3 || '-'}/3</td>
                    <td>{mid?.t4 || '-'}/20</td>
                    <td className="t5-marks">{renderT5Marks(mid?.t5)}</td>
                    <td>{calculateTotal(mid)}/{mid?.t5?.length ? 14 + 3 + 3 + 20 + (mid.t5.length * 20) : 60}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="sc-shell">
      <Navbar />
      <div className="sc-main">
        <Sidebar />
        <main className="sc-content">
          <div className="results-container">
            <div className="student-info">
              <h2>{user?.name}</h2>
              <p>Registration Number: {regNo}</p>
              <p>Branch: {user?.branch}</p>
              <p>Semester: {user?.semester || '5th Semester'}</p>
            </div>

            <div className="mids-container">
              {renderMidTable('mid1', 'Mid Exam 1')}
              {renderMidTable('mid2', 'Mid Exam 2')}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}