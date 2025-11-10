# SCAAMS Frontend - Mock Mode (No Backend Required)

## Changes Made

The frontend has been updated to work **completely without a backend server**. All authentication and data operations now use mock data stored in localStorage.

### Key Changes:

1. **AuthContext.jsx** - Removed all backend API calls
   - Uses pure mock authentication with hardcoded user database
   - No network requests made during login
   - Supports student, faculty, and admin roles

2. **Dashboard Components** - Switched to Mock API
   - `AdminDashboard.jsx` - Now imports from `mockApi.js`
   - `FacultyDashboard.jsx` - Now imports from `mockApi.js`
   - `StudentDashboard.jsx` - Now imports from `mockApi.js`

3. **TokenVerifier.jsx** - Disabled backend verification
   - No longer attempts to verify tokens with backend
   - Token management handled by localStorage only

4. **Login.jsx** - Simplified identifier handling
   - Direct login without backend connection
   - Role-based routing to appropriate dashboards

## Demo Credentials

### Students
- **231fa04d37** (Aarav Patel)
- **231fa04d84** (Diya Reddy)
- **231fa04d01** (Arjun Singh)
- **231fa04d15** (Ananya Iyer)
- **231fa04d22** (Rohan Gupta)

### Faculty
- **faculty1** (Dr. Rajesh Kumar)
- **fac001** (Prof. Priya Sharma)

### Admin
- **admin** (Admin User)

**Password:** Any password that meets the format requirements (8+ characters, lowercase, number)
Example: `Test1234`

## How to Run

```bash
npm install
npm run dev
```

The application will start on `http://localhost:5173` (or another port if 5173 is busy).

## Features Working in Mock Mode

✅ Login with role-based authentication
✅ Role-based dashboard routing
✅ Student Dashboard
✅ Faculty Dashboard  
✅ Admin Dashboard
✅ Mock data persistence in localStorage
✅ Logout functionality

## No Backend Required

This application now runs entirely in the browser with no backend dependencies. All data is stored in localStorage and will persist across page refreshes until the browser cache is cleared.
