# Marks & Attendance Synchronization Guide

## Overview
This guide explains how marks and attendance sync between Faculty and Student dashboards.

## How It Works

### 1. Faculty Posts Marks
**Steps:**
1. Login as Faculty (use any faculty credentials)
2. Go to Faculty Dashboard
3. Click on "Enter Marks" tab
4. Select:
   - Student (from dropdown)
   - Course (e.g., CS501 - Data Structures)
   - Exam Type (Mid 1, Mid 2, or External)
5. Enter marks:
   - For Mid exams: T1, T2, T3, T4, T5-1, T5-2
   - For External: External marks
6. Click "Submit Marks"

**What happens:**
- Marks are stored in localStorage under `scaams_marks`
- Structure: `{ regNo: { courseCode: { examType: { t1, t2, t3, t4, t5, external } } } }`

### 2. Student Views Marks
**Steps:**
1. Login as Student (e.g., regNo: 231FA04D37, password: Test1234)
2. Go to Student Dashboard - you'll see marks in the "Marks Overview" table
3. OR go to "Results" page for detailed Mid 1 and Mid 2 breakdown

**What happens:**
- Student dashboard fetches marks using `marksAPI.getMarksByRegNo(regNo)`
- Marks are displayed in a table showing T1, T2, T3, T4, T5 scores and totals

### 3. Faculty Marks Attendance
**Steps:**
1. Login as Faculty
2. Go to Faculty Dashboard
3. Click on "Mark Attendance" tab
4. Select:
   - Course (e.g., CS501)
   - Date
5. For each student, click "Present" or "Absent"
6. Click "Submit Attendance"

**What happens:**
- Attendance is stored in localStorage under `scaams_attendance`
- Structure: `{ regNo: { courseCode: percentage } }`
- Percentage is calculated automatically (assumes 50 total classes)
- Each "Present" increments the attendance count

### 4. Student Views Attendance
**Steps:**
1. Login as Student
2. Go to Student Dashboard - you'll see attendance percentages in "Attendance Overview"
3. OR go to "Attendance" page for detailed course-wise breakdown

**What happens:**
- Student dashboard fetches attendance using `attendanceAPI.getAttendanceByRegNo(regNo)`
- Attendance percentages are displayed for each course
- Low attendance (<75%) is highlighted in red with warnings

## Test Scenario

### Complete Flow Test:
1. **Login as Faculty**
   - Email: faculty1@vignan.edu or fac001@vignan.edu
   - Password: Test1234

2. **Post Marks for a Student**
   - Select Student: 231FA04D37 - Aarav Patel
   - Select Course: CS501 - Data Structures
   - Select Exam: Mid 1
   - Enter marks: T1=12, T2=3, T3=2, T4=18, T5-1=16, T5-2=18
   - Submit

3. **Mark Attendance**
   - Select Course: CS501
   - Mark student 231FA04D37 as "Present"
   - Submit

4. **Logout and Login as Student**
   - RegNo: 231FA04D37
   - Password: Test1234

5. **Verify Marks**
   - Go to Dashboard → See marks in "Marks Overview"
   - Go to Results page → See detailed Mid 1 marks

6. **Verify Attendance**
   - Go to Dashboard → See attendance percentage for CS501
   - Go to Attendance page → See detailed attendance

## Data Storage

All data is stored in browser's localStorage:
- `scaams_marks` - Student marks
- `scaams_attendance` - Student attendance
- `scaams_students` - Student list
- `scaams_currentUser` - Current logged-in user

## Mock Students Available
- 231FA04D37 - Aarav Patel
- 231FA04D84 - Diya Reddy
- 231FA04D01 - Arjun Singh
- 231FA04D15 - Ananya Iyer
- 231FA04D22 - Rohan Gupta

All students: Password = Test1234

## Troubleshooting

**Issue: No students showing in Faculty Dashboard**
- Solution: Refresh the page - mock students are auto-initialized

**Issue: Marks not showing in Student Dashboard**
- Solution: Make sure you posted marks for that specific student and course

**Issue: Attendance showing 0%**
- Solution: Mark attendance at least once for that course

**Issue: Connection errors**
- Solution: Make sure `USE_MOCK = true` in mockApi.js
