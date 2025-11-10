# Windsurf AI Integration Prompt

## Context
You are working on the SCAAMS (Student College Attendance and Academic Management System) project. The frontend is built with React and currently uses a mock API service with localStorage for data persistence. The UI is complete and should NOT be modified.

## Current Architecture

### Tech Stack
- **Frontend**: React 18 with Vite
- **Routing**: React Router DOM v6
- **State Management**: React Context API
- **Styling**: Inline styles (Vignan college branding colors)
- **Data Storage**: localStorage (temporary, will be replaced with MongoDB)

### Key Files
1. **`src/services/mockApi.js`** - Mock API service (DO NOT MODIFY UI)
2. **`src/context/AuthContext.jsx`** - Authentication management
3. **`src/context/DataContext.jsx`** - Data management (students, marks, attendance)
4. **`src/pages/StudentDashboard.jsx`** - Student view (READ ONLY for students)
5. **`src/pages/FacultyMarksEntry.jsx`** - Faculty marks entry
6. **`src/pages/Login.jsx`** - Login page

## Your Task: Integrate Mock APIs WITHOUT Changing UI

### Objective
Update the Context files to use the new `mockApi.js` service instead of direct localStorage manipulation, while keeping all UI components exactly as they are.

### Step 1: Update AuthContext.jsx

**Current**: Direct localStorage manipulation
**Target**: Use `authAPI` from mockApi.js

```javascript
// Add import at top
import { authAPI } from '../services/mockApi';

// Update login function
const login = async (regNo, password) => {
  try {
    const response = await authAPI.login(regNo, password);
    
    if (response.success) {
      setUser(response.data);
      return { success: true };
    } else {
      return { success: false, message: response.message };
    }
  } catch (error) {
    return { success: false, message: 'Login failed' };
  }
};

// Update logout function
const logout = async () => {
  await authAPI.logout();
  setUser(null);
};
```

### Step 2: Update DataContext.jsx

**Current**: Direct localStorage manipulation
**Target**: Use appropriate APIs from mockApi.js

```javascript
// Add imports at top
import { studentAPI, marksAPI, attendanceAPI, subjectsAPI } from '../services/mockApi';

// Update initialization to fetch from API
useEffect(() => {
  const initializeData = async () => {
    // Fetch students
    const studentsResponse = await studentAPI.getAllStudents();
    if (studentsResponse.success) {
      setStudents(studentsResponse.data);
    }
    
    // Fetch subjects
    const subjectsResponse = await subjectsAPI.getAllSubjects();
    if (subjectsResponse.success) {
      setSubjects(subjectsResponse.data);
    }
    
    // Similar for other data...
  };
  
  initializeData();
}, []);

// Update postMarks function
const postMarks = async (regNo, subjectCode, examType, marksData) => {
  const response = await marksAPI.postMarks(regNo, subjectCode, examType, marksData);
  
  if (response.success) {
    // Update local state
    setMarks(prev => ({
      ...prev,
      [regNo]: {
        ...prev[regNo],
        [subjectCode]: {
          ...prev[regNo]?.[subjectCode],
          [examType]: marksData
        }
      }
    }));
    return { success: true, message: response.message };
  }
  return { success: false, message: response.message };
};

// Update postAttendance function
const postAttendance = async (regNo, subjectCode, percentage) => {
  const response = await attendanceAPI.postAttendance(regNo, subjectCode, percentage);
  
  if (response.success) {
    setAttendance(prev => ({
      ...prev,
      [regNo]: {
        ...prev[regNo],
        [subjectCode]: percentage
      }
    }));
    return { success: true, message: response.message };
  }
  return { success: false, message: response.message };
};
```

### Step 3: Ensure Data Fetching in Components

**StudentDashboard.jsx** - Should fetch data on mount:
```javascript
useEffect(() => {
  const fetchStudentData = async () => {
    if (user?.regNo) {
      // Fetch marks
      const marksResponse = await marksAPI.getMarksByRegNo(user.regNo);
      // Update context or local state
      
      // Fetch attendance
      const attendanceResponse = await attendanceAPI.getAttendanceByRegNo(user.regNo);
      // Update context or local state
    }
  };
  
  fetchStudentData();
}, [user]);
```

## Important Rules

### ✅ DO:
1. Update Context files to use mockApi.js
2. Add async/await for API calls
3. Handle loading states
4. Handle error responses
5. Keep all existing functionality working
6. Maintain data structure compatibility
7. Add try-catch blocks for error handling

### ❌ DO NOT:
1. Change any UI components (StudentDashboard, FacultyMarksEntry, Login, etc.)
2. Modify inline styles or colors
3. Change component structure or layout
4. Remove or rename existing functions
5. Alter the data format that components expect
6. Change the mockApi.js file structure

## Testing Checklist

After integration, verify:
- [ ] Login works with demo credentials
- [ ] Student dashboard displays marks correctly
- [ ] Faculty can post marks successfully
- [ ] Attendance data displays correctly
- [ ] Data persists after page refresh
- [ ] No console errors
- [ ] All existing features still work
- [ ] UI remains unchanged

## Demo Credentials

**Student:**
- RegNo: `231fa04d37`
- Password: `student123`

**Faculty:**
- Faculty ID: `fac001`
- Password: `faculty123`

## Expected Behavior

### Login Flow
1. User enters credentials
2. `authAPI.login()` is called
3. Response contains user data
4. User is redirected to appropriate dashboard
5. Data is fetched for the user

### Marks Entry Flow (Faculty)
1. Faculty selects student and subject
2. Enters marks data
3. `marksAPI.postMarks()` is called
4. Success message displayed
5. Data saved to localStorage via mockApi

### View Marks Flow (Student)
1. Student logs in
2. `marksAPI.getMarksByRegNo()` is called
3. Marks displayed in tables
4. Can toggle between Mid 1 and Mid 2

## Code Quality Requirements

1. **Async/Await**: Use async/await for all API calls
2. **Error Handling**: Wrap API calls in try-catch
3. **Loading States**: Show loading indicators during API calls
4. **Type Safety**: Maintain consistent data types
5. **Comments**: Add comments explaining API integration points

## Example: Complete Function Update

**Before (Direct localStorage):**
```javascript
const postMarks = (regNo, subjectCode, examType, marksData) => {
  const marks = JSON.parse(localStorage.getItem('scaams_marks') || '{}');
  if (!marks[regNo]) marks[regNo] = {};
  if (!marks[regNo][subjectCode]) marks[regNo][subjectCode] = {};
  marks[regNo][subjectCode][examType] = marksData;
  localStorage.setItem('scaams_marks', JSON.stringify(marks));
  setMarks(marks);
};
```

**After (Using mockApi):**
```javascript
const postMarks = async (regNo, subjectCode, examType, marksData) => {
  try {
    setLoading(true);
    const response = await marksAPI.postMarks(regNo, subjectCode, examType, marksData);
    
    if (response.success) {
      // Update local state
      setMarks(prev => ({
        ...prev,
        [regNo]: {
          ...prev[regNo],
          [subjectCode]: {
            ...prev[regNo]?.[subjectCode],
            [examType]: marksData
          }
        }
      }));
      setLoading(false);
      return { success: true, message: response.message };
    } else {
      setLoading(false);
      return { success: false, message: response.message };
    }
  } catch (error) {
    setLoading(false);
    console.error('Error posting marks:', error);
    return { success: false, message: 'Failed to post marks' };
  }
};
```

## Migration Path to Real Backend

When MongoDB backend is ready:

1. Update `mockApi.js`:
   ```javascript
   const USE_MOCK = false;
   const API_BASE_URL = 'http://your-backend-url.com/api';
   ```

2. No other changes needed - the Context files will automatically use real API

## Success Criteria

✅ All features work exactly as before
✅ No UI changes visible to users
✅ API calls use mockApi.js service
✅ Data persists in localStorage
✅ Loading states implemented
✅ Error handling in place
✅ Console has no errors
✅ Code is clean and documented

---

## Windsurf AI Command

**Use this prompt with Windsurf AI:**

```
Integrate the mockApi.js service into AuthContext.jsx and DataContext.jsx without modifying any UI components. 

Requirements:
1. Replace all direct localStorage calls with mockApi functions
2. Add async/await for all API calls
3. Implement proper error handling with try-catch
4. Add loading states where appropriate
5. Maintain exact same data structure and function signatures
6. DO NOT modify any component files (StudentDashboard, FacultyMarksEntry, Login, etc.)
7. DO NOT change any UI styling or layout
8. Ensure all existing functionality continues to work

Test with demo credentials:
- Student: 231fa04d37 / student123
- Faculty: fac001 / faculty123

Verify that login, marks viewing, marks entry, and attendance all work correctly after integration.
```

---

**Ready to integrate!** This setup allows you to develop the frontend completely independently while maintaining a clear path to backend integration later.
