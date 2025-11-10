# Mock API Integration Guide

## Overview
This project uses a mock API service that simulates backend functionality using localStorage. This allows you to develop and test the frontend without needing a real backend server running.

## Features
- ✅ **No backend required** - All data stored in browser localStorage
- ✅ **Realistic API simulation** - Includes network delays and response formats
- ✅ **Easy migration** - Switch to real backend by changing one flag
- ✅ **Persistent data** - Data survives page refreshes
- ✅ **Full CRUD operations** - Create, Read, Update, Delete for all entities

## File Structure
```
src/
├── services/
│   └── mockApi.js          # Mock API service (NEW)
├── context/
│   ├── AuthContext.jsx     # Authentication context (uses mockApi)
│   └── DataContext.jsx     # Data management context (uses mockApi)
└── pages/
    ├── StudentDashboard.jsx
    ├── FacultyMarksEntry.jsx
    └── Login.jsx
```

## Available APIs

### 1. Authentication API (`authAPI`)
```javascript
import { authAPI } from './services/mockApi';

// Login
const response = await authAPI.login('231fa04d37', 'password123');
// Response: { success: true, data: {...user}, message: 'Login successful' }

// Logout
await authAPI.logout();

// Get current user
const user = await authAPI.getCurrentUser();
```

### 2. Student API (`studentAPI`)
```javascript
import { studentAPI } from './services/mockApi';

// Get all students
const students = await studentAPI.getAllStudents();

// Get student by registration number
const student = await studentAPI.getStudentByRegNo('231fa04d37');

// Get students by branch
const cseStudents = await studentAPI.getStudentsByBranch('CSE');

// Add new student
const newStudent = await studentAPI.addStudent({
  regNo: '231fa04d99',
  name: 'New Student',
  email: 'newstudent@vignan.ac.in',
  branch: 'CSE',
  semester: 'N/A'
});
```

### 3. Marks API (`marksAPI`)
```javascript
import { marksAPI } from './services/mockApi';

// Get marks for a student
const marks = await marksAPI.getMarksByRegNo('231fa04d37');

// Post marks
await marksAPI.postMarks('231fa04d37', 'CS101', 'mid1', {
  t1: 12,
  t2: 3,
  t3: 2,
  t4: 18,
  t5: [18, 19, 17, 20]
});

// Get marks by subject (for faculty)
const subjectMarks = await marksAPI.getMarksBySubject('CS101', 'mid1');
```

### 4. Attendance API (`attendanceAPI`)
```javascript
import { attendanceAPI } from './services/mockApi';

// Get attendance for a student
const attendance = await attendanceAPI.getAttendanceByRegNo('231fa04d37');

// Post attendance
await attendanceAPI.postAttendance('231fa04d37', 'CS101', 85);

// Mark bulk attendance
await attendanceAPI.markBulkAttendance('CS101', [
  { regNo: '231fa04d37', present: true },
  { regNo: '231fa04d38', present: false }
]);
```

### 5. Faculty API (`facultyAPI`)
```javascript
import { facultyAPI } from './services/mockApi';

// Get all faculty
const faculty = await facultyAPI.getAllFaculty();

// Get faculty by ID
const member = await facultyAPI.getFacultyById('fac001');
```

### 6. Subjects API (`subjectsAPI`)
```javascript
import { subjectsAPI } from './services/mockApi';

// Get subjects by branch
const subjects = await subjectsAPI.getSubjectsByBranch('CSE');

// Get all subjects
const allSubjects = await subjectsAPI.getAllSubjects();
```

## How to Use

### Current Setup (Mock API)
The mock API is **already integrated** and working. All your existing functionality uses it:

1. **Login** - Authenticates against localStorage data
2. **View Marks** - Fetches from localStorage
3. **Post Marks** - Saves to localStorage
4. **View Attendance** - Fetches from localStorage
5. **Mark Attendance** - Saves to localStorage

### Switching to Real Backend

When your MongoDB + Node.js backend is ready:

1. **Update the flag in `mockApi.js`:**
```javascript
const USE_MOCK = false; // Change from true to false
const API_BASE_URL = 'http://your-backend-url.com/api'; // Update URL
```

2. **That's it!** The same API calls will now hit your real backend.

## Data Storage (localStorage Keys)

The mock API uses these localStorage keys:
- `scaams_users` - User accounts (students, faculty, admin)
- `scaams_students` - Student information
- `scaams_faculty` - Faculty information
- `scaams_subjects` - Subject data by branch
- `scaams_marks` - Student marks data
- `scaams_attendance` - Student attendance data
- `scaams_currentUser` - Currently logged-in user

## Sample Data

### Demo Credentials
**Student:**
- RegNo: `231fa04d37`
- Password: `student123`

**Faculty:**
- Faculty ID: `fac001`
- Password: `faculty123`

### Pre-loaded Data
The system comes with:
- 2 demo students (CSE branch)
- 2 faculty members
- 5 subjects per branch (CSE, ECE, EEE, IT, B.Pharmacy)
- Sample marks for demo students
- Sample attendance records

## API Response Format

All API calls return a consistent format:
```javascript
{
  success: boolean,      // true if successful, false if error
  data: any,            // Response data (user, students, marks, etc.)
  message: string,      // Human-readable message
  timestamp: string     // ISO timestamp of response
}
```

## Error Handling

```javascript
try {
  const response = await studentAPI.getStudentByRegNo('231fa04d37');
  
  if (response.success) {
    console.log('Student:', response.data);
  } else {
    console.error('Error:', response.message);
  }
} catch (error) {
  console.error('Network error:', error);
}
```

## Testing the Mock API

### Open Browser Console and try:
```javascript
// Import the API (if using in console, access via window)
import mockAPI from './services/mockApi';

// Test login
const loginResult = await mockAPI.auth.login('231fa04d37', 'student123');
console.log(loginResult);

// Test getting marks
const marks = await mockAPI.marks.getMarksByRegNo('231fa04d37');
console.log(marks);

// Test posting marks
const postResult = await mockAPI.marks.postMarks(
  '231fa04d37', 
  'CS101', 
  'mid1', 
  { t1: 14, t2: 3, t3: 3, t4: 20, t5: [20, 19, 18, 20] }
);
console.log(postResult);
```

## Clearing Data

To reset all data to initial state:
```javascript
// Clear all localStorage data
localStorage.clear();

// Reload the page
window.location.reload();
```

## Future Backend Integration

### Expected Backend API Endpoints

When building your real backend, implement these endpoints:

#### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

#### Students
- `GET /api/students` - Get all students
- `GET /api/students/:regNo` - Get student by regNo
- `GET /api/students/branch/:branch` - Get students by branch
- `POST /api/students` - Add new student

#### Marks
- `GET /api/marks/:regNo` - Get marks by regNo
- `POST /api/marks` - Post marks
- `GET /api/marks/subject/:subjectCode/:examType` - Get marks by subject

#### Attendance
- `GET /api/attendance/:regNo` - Get attendance by regNo
- `POST /api/attendance` - Post attendance
- `POST /api/attendance/bulk` - Mark bulk attendance

#### Faculty
- `GET /api/faculty` - Get all faculty
- `GET /api/faculty/:facultyId` - Get faculty by ID

#### Subjects
- `GET /api/subjects` - Get all subjects
- `GET /api/subjects/branch/:branch` - Get subjects by branch

## Benefits of This Approach

1. ✅ **Develop without backend** - Frontend team can work independently
2. ✅ **Realistic testing** - Simulates network delays and responses
3. ✅ **Easy migration** - One-line change to switch to real backend
4. ✅ **Data persistence** - localStorage keeps data between sessions
5. ✅ **No setup required** - Works immediately, no server needed
6. ✅ **Consistent API** - Same interface for mock and real backend

## Troubleshooting

### Data not persisting?
- Check if localStorage is enabled in your browser
- Check browser console for errors
- Try clearing localStorage and reloading

### API calls failing?
- Check browser console for errors
- Verify the data exists in localStorage
- Check the API response format

### Need to reset data?
```javascript
localStorage.clear();
window.location.reload();
```

## Next Steps

1. ✅ **Current**: Using mock API with localStorage
2. 🔄 **Next**: Build MongoDB + Node.js backend
3. 🎯 **Future**: Switch `USE_MOCK = false` and update `API_BASE_URL`

---

**Note**: This mock API is production-ready for frontend development and testing. When your backend is ready, the transition will be seamless!
