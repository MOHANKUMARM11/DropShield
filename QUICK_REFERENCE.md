# Quick Reference Guide - Learning Management System

## 🎯 Quick Start (60 seconds)

1. **Download the files:**
   - index.html
   - style.css
   - script.js

2. **Open index.html in browser**

3. **Select your role:**
   - Student → Login/Signup
   - Mentor → Login
   - Admin → Login

## 🔑 Test Credentials

### Admin Login
```
Email: admin@example.com
Password: admin123
```

### Pre-loaded Student
```
Email: john@student.edu
Password: password123
Status: Approved (Ready to login)
Assigned Mentor: Dr. Sarah Johnson
```

### Pre-loaded Mentors
```
1. Dr. Sarah Johnson - sarah@mentor.edu
2. Prof. James Williams - james@mentor.edu
3. Dr. Emily Davis - emily@mentor.edu
Password: password123 (for all)
```

## ✨ Key Features

### Student Side
✅ Register → Get Admin Approval → Auto-Assign Mentor → Login → View Dashboard
✅ Password Recovery → Forgot Password → Reset Code → New Password
✅ View Assigned Mentor Details in Dashboard

### Admin Side
✅ Dashboard → View Statistics
✅ Signup Requests → Approve/Reject Students
✅ Mentor Management → Add/Delete Mentors
✅ Student Management → Add/Delete Students with Mentor Assignment

### Mentor Side
✅ View Assigned Students
✅ Monitor Progress
✅ Track Sessions

## 🧪 Testing Scenarios

### Test Scenario 1: New Student Signup
1. Click "Student"
2. Click "Create Account"
3. Fill in: Name, Email, Password
4. Click "Submit Request"
5. Go to Admin Panel
6. Go to "Signup Requests"
7. Click "Approve"
8. Student is auto-assigned a mentor

**Result:** ✅ Student approved with random mentor assigned

### Test Scenario 2: Mentor Assignment Verification
1. Login as approved student
2. Check Dashboard
3. Look at "Assigned Mentor" card
4. See mentor name, designation, email

**Result:** ✅ Mentor is randomly assigned and displayed

### Test Scenario 3: Add New Mentor
1. Login as Admin (admin@example.com / admin123)
2. Click "Mentor Management"
3. Click "Add Mentor"
4. Fill form:
   - Name: Dr. Test Mentor
   - Designation: Senior Professor
   - Email: test@mentor.edu
   - Password: password123
5. Click "Add Mentor"

**Result:** ✅ Mentor added and appears in list

### Test Scenario 4: Add New Student (by Admin)
1. Login as Admin
2. Click "Student Management"
3. Click "Add Student"
4. Fill form:
   - Name: Test Student
   - Email: test@student.edu
   - Password: password123
   - Select Mentor: Dr. Sarah Johnson
5. Click "Add Student"

**Result:** ✅ Student added with assigned mentor

### Test Scenario 5: Forgot Password
1. Click "Forgot Password?"
2. Enter email
3. See reset code
4. Enter new password
5. Confirm password
6. Click "Reset Password"

**Result:** ✅ Password reset successful

## 🎨 UI Elements Breakdown

### Role Selection Page
- 3 role options (Student, Mentor, Admin)
- Icon-based selection
- Gradient background

### Login Page
- Email and password fields
- Password visibility toggle
- Forgot password link
- Create account link (students only)
- Role indicator badge

### Student Signup Page
- Name field
- Email field
- Password field
- Confirm password field
- Info box explaining approval process
- Validation messages

### Forgot Password Flow
1. Email entry
2. Reset code display
3. New password entry
4. Password confirmation

### Student Dashboard
- Welcome message
- Assigned mentor card (with name, designation, email)
- Academic progress
- Attendance stats
- Recent alerts

### Mentor Dashboard
- Total students
- Active sessions
- Pending reviews
- Recent alerts

### Admin Dashboard
- 4 tabs: Dashboard, Signup Requests, Mentors, Students
- Statistics cards
- Responsive lists
- Add/Delete buttons with icons
- Inline forms

## 🔄 Auto Mentor Assignment Logic

When a student signup is approved:
```javascript
const randomMentor = mentors[Math.floor(Math.random() * mentors.length)];
student.mentor = randomMentor.name;
```

The system:
1. Picks a random mentor from available mentors
2. Assigns to newly approved student
3. Displays on student dashboard
4. Can be changed by admin

## 📊 Data Persistence Notes

⚠️ **Important:** All data is stored in browser memory
- Data resets when page is refreshed
- No database backend (frontend only)
- For production, connect to backend API

## ✅ Form Validation Rules

### Student Signup
- Name: Min 2 characters
- Email: Valid format, must be unique
- Password: Min 6 characters
- Passwords: Must match

### Mentor Addition
- Name: Required, min 2 characters
- Designation: Required
- Email: Valid format, must be unique
- Password: Min 6 characters

### Student Addition
- Name: Required, min 2 characters
- Email: Valid format, must be unique
- Password: Min 6 characters
- Mentor: Must be selected

## 🎯 Email Format

All emails follow standard format:
- `name@domain.com`
- Examples: john@student.edu, sarah@mentor.edu

## 🔐 Password Requirements

- Minimum 6 characters
- No special character requirements (demo only)
- For production: Add complexity requirements

## 📱 Responsive Design

✅ Works on:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (480px - 767px)
- Small mobile (< 480px)

## 🎓 Role-Based Dashboards

| Feature | Student | Mentor | Admin |
|---------|---------|--------|-------|
| View Mentor | ✅ | - | ✅ |
| View Students | - | ✅ | ✅ |
| Add Mentor | - | - | ✅ |
| Add Student | - | - | ✅ |
| Approve Signups | - | - | ✅ |
| View Progress | ✅ | ✅ | ✅ |

## 🚀 Performance Notes

- Pure HTML/CSS/JavaScript (no frameworks)
- Fast load time
- Smooth animations
- Responsive design
- No external dependencies (except Font Awesome icons)

## 🔗 Links & Buttons

All navigation is button-based:
- Role Selection → Login
- Forgot Password → Reset Password
- Create Account → Signup
- Logout → Role Selection

## 💡 Tips & Tricks

1. **Test with different roles:** Try each role to see different interfaces
2. **Create test accounts:** Use signup feature to create test students
3. **Approve multiple requests:** Add multiple students and approve them
4. **Check mentor assignment:** Each approved student gets random mentor
5. **Try forgot password:** Test the password reset flow
6. **Use different email formats:** student@edu.com, mentor@uni.org, etc.

## 📋 Common Tasks

### To create a new user account:
1. Select role
2. Click "Create Account" (students) or use admin panel
3. Fill form with valid data
4. Submit
5. Admin approves (if student signup)

### To assign mentor:
- **Automatic:** When student signup is approved
- **Manual:** When admin adds student, select mentor from dropdown

### To change mentor:
- Not yet implemented in this version
- Can be added in future updates

### To delete user:
1. Go to Admin Dashboard
2. Go to relevant management tab
3. Click Delete button on user

## 🎉 Success Indicators

Look for these on screen:
- ✅ Green checkmarks for success
- ❌ Red X marks for errors
- ⚠️ Info messages for notifications
- Status badges showing approval status

## 🔍 Debugging Tips

If something doesn't work:
1. Open browser console (F12)
2. Check for JavaScript errors
3. Verify all files are in same directory
4. Refresh page (Ctrl+F5)
5. Check that data was entered correctly
6. Try different credentials

## 📞 Support Resources

- Check README.md for detailed documentation
- Review form validation messages
- Use demo credentials to test
- Test each feature one at a time

---

**Quick Start Summary:**
1. Open index.html
2. Select role
3. Use test credentials OR create new account
4. Explore features
5. Admin panel at admin@example.com / admin123

**You're all set! Happy testing! 🎉**
