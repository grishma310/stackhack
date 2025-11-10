import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const { user } = useAuth();

  // In-memory (persisted to localStorage) data stores
  const [students, setStudents] = useState(() => {
    const s = localStorage.getItem("scaams_students");
    return s
      ? JSON.parse(s)
      : [
          { regNo: "231fa04d37", name: "Aarav Patel", branch: "CSE", semester: 5, email: "231fa04d37@gmail.com" },
          { regNo: "231fa04d84", name: "Diya Reddy", branch: "CSE", semester: 5, email: "231fa04d84@gmail.com" },
          { regNo: "231fa04d01", name: "Arjun Singh", branch: "CSE", semester: 5, email: "231fa04d01@gmail.com" },
          { regNo: "231fa04d15", name: "Ananya Iyer", branch: "CSE", semester: 5, email: "231fa04d15@gmail.com" },
          { regNo: "231fa04d22", name: "Rohan Gupta", branch: "CSE", semester: 5, email: "231fa04d22@gmail.com" },
          { regNo: "231fa04d38", name: "Anil Kumar", branch: "CSE", semester: 4, email: "231fa04d38@gmail.com" },
          { regNo: "231fa04d39", name: "Sita Devi", branch: "CSE", semester: 4, email: "231fa04d39@gmail.com" },
          { regNo: "231fa04e40", name: "Rahul Sharma", branch: "ECE", semester: 4, email: "231fa04e40@gmail.com" },
        ];
  });

  const [faculty, setFaculty] = useState(() => {
    const s = localStorage.getItem("scaams_faculty");
    return s
      ? JSON.parse(s)
      : [
          { id: "fac001", name: "Dr. Ramesh", email: "faculty1@vignan.edu", dept: "CSE" },
          { id: "fac002", name: "Prof. Suresh", email: "faculty2@vignan.edu", dept: "ECE" },
        ];
  });

  // subjects list organized by branch
  const [subjects, setSubjects] = useState(() => {
    const s = localStorage.getItem("scaams_subjects");
    return s ? JSON.parse(s) : {
      "CSE": [
        { code: "CS401", name: "Data Structures", credits: 4 },
        { code: "CS402", name: "Database Management Systems", credits: 4 },
        { code: "CS403", name: "Operating Systems", credits: 4 },
        { code: "CS404", name: "Computer Networks", credits: 3 },
        { code: "CS405", name: "Software Engineering", credits: 3 },
        { code: "CS406", name: "Web Technologies", credits: 3 },
      ],
      "ECE": [
        { code: "EC401", name: "Digital Signal Processing", credits: 4 },
        { code: "EC402", name: "Microprocessors", credits: 4 },
        { code: "EC403", name: "Control Systems", credits: 4 },
        { code: "EC404", name: "Communication Systems", credits: 3 },
        { code: "EC405", name: "VLSI Design", credits: 3 },
      ],
      "EEE": [
        { code: "EE401", name: "Power Systems", credits: 4 },
        { code: "EE402", name: "Electrical Machines", credits: 4 },
        { code: "EE403", name: "Control Systems", credits: 4 },
        { code: "EE404", name: "Power Electronics", credits: 3 },
      ],
      "IT": [
        { code: "IT401", name: "Information Security", credits: 4 },
        { code: "IT402", name: "Cloud Computing", credits: 4 },
        { code: "IT403", name: "Mobile Application Development", credits: 3 },
        { code: "IT404", name: "Data Analytics", credits: 3 },
      ],
      "B.Pharmacy": [
        { code: "PH401", name: "Pharmaceutical Chemistry", credits: 4 },
        { code: "PH402", name: "Pharmacology", credits: 4 },
        { code: "PH403", name: "Pharmaceutics", credits: 4 },
        { code: "PH404", name: "Pharmacognosy", credits: 3 },
      ],
    };
  });

  // marks = { regNo: { courseCode: { mid1: {t1,t2,t3,t4,t5:[...]}, mid2: {...}, external, semMarks } } }
  const [marks, setMarks] = useState(() => {
    const s = localStorage.getItem("scaams_marks");
    return s
      ? JSON.parse(s)
      : {
          "231fa04d37": {
            "CS401": {
              mid1: { t1: 14, t2: 3, t3: 3, t4: 20, t5: [20, 18, 19, 20] },
              mid2: { t1: 13, t2: 3, t3: 2, t4: 19, t5: [19, 20, 18, 19] },
              external: 85,
              semMarks: 228,
            },
            "CS402": {
              mid1: { t1: 12, t2: 3, t3: 3, t4: 18, t5: [18, 17, 20, 19] },
              mid2: { t1: 14, t2: 2, t3: 3, t4: 20, t5: [20, 19, 18, 20] },
              external: 78,
              semMarks: 215,
            },
            "CS403": {
              mid1: { t1: 13, t2: 2, t3: 3, t4: 19, t5: [19, 18, 20, 18] },
              mid2: { t1: 12, t2: 3, t3: 2, t4: 18, t5: [18, 19, 17, 19] },
              external: 82,
              semMarks: 220,
            },
            "CS404": {
              mid1: { t1: 14, t2: 3, t3: 3, t4: 20, t5: [20, 19, 20, 20] },
              mid2: { t1: 13, t2: 3, t3: 3, t4: 19, t5: [19, 20, 19, 20] },
              external: 88,
              semMarks: 235,
            },
            "CS405": {
              mid1: { t1: 11, t2: 2, t3: 3, t4: 17, t5: [17, 18, 19, 18] },
              mid2: { t1: 13, t2: 3, t3: 2, t4: 18, t5: [19, 18, 20, 19] },
              external: 75,
              semMarks: 208,
            },
            "CS406": {
              mid1: { t1: 12, t2: 3, t3: 3, t4: 19, t5: [19, 20, 18, 19] },
              mid2: { t1: 14, t2: 3, t3: 3, t4: 20, t5: [20, 19, 20, 20] },
              external: 80,
              semMarks: 225,
            },
          },
        };
  });

  // attendance = { regNo: { courseCode: 82 (percentage) } }
  const [attendance, setAttendance] = useState(() => {
    const s = localStorage.getItem("scaams_attendance");
    return s ? JSON.parse(s) : {
      "231fa04d37": {
        "CS401": 92,
        "CS402": 88,
        "CS403": 85,
        "CS404": 90,
        "CS405": 78,
        "CS406": 95,
      },
    };
  });

  // persist all to localStorage
  useEffect(() => localStorage.setItem("scaams_students", JSON.stringify(students)), [students]);
  useEffect(() => localStorage.setItem("scaams_faculty", JSON.stringify(faculty)), [faculty]);
  useEffect(() => localStorage.setItem("scaams_subjects", JSON.stringify(subjects)), [subjects]);
  useEffect(() => localStorage.setItem("scaams_marks", JSON.stringify(marks)), [marks]);
  useEffect(() => localStorage.setItem("scaams_attendance", JSON.stringify(attendance)), [attendance]);

  // APIs
  function addStudent(student) {
    setStudents(prev => {
      if (prev.some(s => s.regNo === student.regNo)) return prev;
      return [...prev, student];
    });
  }

  function addFaculty(f) {
    setFaculty(prev => {
      if (prev.some(x => x.id === f.id || x.email === f.email)) return prev;
      return [...prev, f];
    });
  }

  // Faculty posts/updates marks for a student
  function postMarks(regNo, courseCode, marksObj) {
    const normalizedRegNo = regNo?.toLowerCase();
    setMarks(prev => {
      return {
        ...prev,
        [normalizedRegNo]: {
          ...(prev[normalizedRegNo] || {}),
          [courseCode]: {
            ...(prev[normalizedRegNo] ? prev[normalizedRegNo][courseCode] : {}),
            ...marksObj,
          },
        },
      };
    });
  }

  // Faculty marks attendance percentage for a student-course
  function postAttendance(regNo, courseCode, percent) {
    const normalizedRegNo = regNo?.toLowerCase();
    setAttendance(prev => ({
      ...prev,
      [normalizedRegNo]: {
        ...(prev[normalizedRegNo] || {}),
        [courseCode]: percent,
      },
    }));
  }

  function getStudent(regNo) {
    const found = students.find(s => s.regNo.toLowerCase() === (regNo || "").toLowerCase());
    
    // If student not found but regNo matches valid format, create a default student object
    if (!found && regNo) {
      const regNoPattern = /^\d{3}fa\d{2}[a-z]\d{2}$/i;
      if (regNoPattern.test(regNo)) {
        return {
          regNo: regNo,
          name: "Student",
          branch: "CSE",
          semester: 4,
          email: `${regNo}@gmail.com`
        };
      }
    }
    
    return found || null;
  }

  function getMarksByRegNo(regNo) {
    // Case-insensitive lookup
    const normalizedRegNo = regNo?.toLowerCase();
    const foundKey = Object.keys(marks).find(key => key.toLowerCase() === normalizedRegNo);
    return marks[foundKey] || {};
  }

  function getAttendanceByRegNo(regNo) {
    // Case-insensitive lookup
    const normalizedRegNo = regNo?.toLowerCase();
    const foundKey = Object.keys(attendance).find(key => key.toLowerCase() === normalizedRegNo);
    return attendance[foundKey] || {};
  }

  function getSubjectsByBranch(branch) {
    return subjects[branch] || [];
  }

  function getAllSubjects() {
    return Object.values(subjects).flat();
  }

  return (
    <DataContext.Provider value={{
      students, faculty, subjects, marks, attendance,
      addStudent, addFaculty, postMarks, postAttendance,
      getStudent, getMarksByRegNo, getAttendanceByRegNo,
      getSubjectsByBranch, getAllSubjects
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
export default DataContext;
