# Testing Guide - SCAAMS Frontend

## 🌐 Application URL
**http://localhost:5174**

---

## 🧪 Test Scenarios

### Test 1: Student Login and Navigation
1. Open http://localhost:5174
2. Select **Role: Student**
3. Enter ID: `231fa04d37`
4. Enter Password: `Test1234`
5. Click **Login**
6. ✅ Should see Student Dashboard with welcome message
7. Click **Attendance** in sidebar
8. ✅ Should see attendance records page
9. Click **Results** in sidebar
10. ✅ Should see exam results page
11. Click **Marks** in sidebar
12. ✅ Should see marks page
13. Click **Demo Papers** in sidebar
14. ✅ Should see demo papers page
15. Click **Dashboard** in sidebar
16. ✅ Should return to dashboard
17. Click **Logout**
18. ✅ Should redirect to login page

### Test 2: Faculty Login and Navigation
1. Open http://localhost:5174
2. Select **Role: Faculty**
3. Enter ID: `faculty1`
4. Enter Password: `Test1234`
5. Click **Login**
6. ✅ Should see Faculty Dashboard
7. Click **Attendance** in sidebar
8. ✅ Should see attendance marking page with student list
9. Try marking some students present/absent
10. ✅ Should be able to toggle attendance
11. Click **Marks Entry** in sidebar
12. ✅ Should see marks entry form
13. Click **Dashboard** in sidebar
14. ✅ Should return to dashboard
15. Click **Logout**
16. ✅ Should redirect to login page

### Test 3: Admin Login and Navigation
1. Open http://localhost:5174
2. Select **Role: Admin**
3. Enter ID: `admin`
4. Enter Password: `Test1234`
5. Click **Login**
6. ✅ Should see Admin Dashboard
7. Click **Reports** in sidebar
8. ✅ Should see reports page
9. Click **Export Students CSV** button
10. ✅ Should download CSV file
11. Click **Dashboard** in sidebar
12. ✅ Should return to dashboard
13. Click **Logout**
14. ✅ Should redirect to login page

### Test 4: Authentication Persistence
1. Login as any user (e.g., student `231fa04d37`)
2. Navigate to any page (e.g., Attendance)
3. **Refresh the browser (F5 or Ctrl+R)**
4. ✅ Should stay on the same page (NOT redirect to login)
5. User should still be logged in
6. Navigate to another page
7. ✅ Should work without asking for login again

### Test 5: Role-Based Access Control
1. Login as Student (`231fa04d37`)
2. Try to manually navigate to faculty page: http://localhost:5174/faculty-dashboard
3. ✅ Should redirect to login page (access denied)
4. Login as Faculty (`faculty1`)
5. Try to manually navigate to admin page: http://localhost:5174/admin-dashboard
6. ✅ Should redirect to login page (access denied)

### Test 6: Invalid Login
1. Open http://localhost:5174
2. Select **Role: Student**
3. Enter ID: `invalid123`
4. Enter Password: `Test1234`
5. Click **Login**
6. ✅ Should show error message "Invalid credentials. User not found."
7. Enter ID: `231fa04d37`
8. Select **Role: Admin** (wrong role)
9. Click **Login**
10. ✅ Should show error message "Invalid credentials. Role mismatch."

---

## 📊 Expected Behavior Summary

| Action | Expected Result |
|--------|----------------|
| Login with valid credentials | Redirect to role-based dashboard |
| Navigate between pages | Pages load instantly without login prompt |
| Refresh page while logged in | Stay on same page, remain logged in |
| Logout | Clear session, redirect to login |
| Access unauthorized route | Redirect to login |
| Invalid credentials | Show error message |
| Role mismatch | Show error message |

---

## 🔍 What to Check

### Visual Checks
- ✅ Navbar displays user name and role
- ✅ Sidebar shows correct menu items for role
- ✅ Dashboard shows user information
- ✅ All pages have consistent styling
- ✅ No blank/white pages
- ✅ No loading spinners that never disappear

### Functional Checks
- ✅ All sidebar links work
- ✅ All buttons are clickable
- ✅ Forms accept input
- ✅ Data displays correctly
- ✅ Logout button works
- ✅ Navigation doesn't break authentication

### Console Checks (F12 → Console)
- ✅ No red error messages
- ✅ No 404 errors
- ✅ No "Cannot read property" errors
- ✅ Login logs show successful authentication

---

## 🐛 Common Issues and Solutions

### Issue: Blank page after login
**Solution:** Already fixed! Dashboard now loads user data directly.

### Issue: Redirected to login when navigating
**Solution:** Already fixed! PrivateRoute now waits for auth check.

### Issue: Faculty routes don't work
**Solution:** Already fixed! Routes accept both "faculty" and "teacher" roles.

### Issue: Page stuck on "Loading..."
**Solution:** Already fixed! All dashboards handle missing data gracefully.

---

## ✅ All Tests Should Pass

If any test fails, check:
1. Is the dev server running? (http://localhost:5174)
2. Is localStorage cleared? (Try Ctrl+Shift+Delete → Clear browsing data)
3. Are there console errors? (F12 → Console)
4. Is the correct role selected during login?

---

## 🎯 Success Criteria

✅ All 6 test scenarios pass
✅ No console errors
✅ No blank pages
✅ Authentication persists
✅ All routes work
✅ All features functional

---

## 📝 Test Results Template

```
Test 1: Student Login and Navigation - [ PASS / FAIL ]
Test 2: Faculty Login and Navigation - [ PASS / FAIL ]
Test 3: Admin Login and Navigation - [ PASS / FAIL ]
Test 4: Authentication Persistence - [ PASS / FAIL ]
Test 5: Role-Based Access Control - [ PASS / FAIL ]
Test 6: Invalid Login - [ PASS / FAIL ]

Overall Status: [ ALL PASS / NEEDS FIXES ]
```

---

## 🚀 Ready to Test!

Open http://localhost:5174 and start testing!
