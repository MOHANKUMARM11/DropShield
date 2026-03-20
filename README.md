# Learning Management System - Frontend

A complete, modern frontend for a Learning Management System (LMS) with student authentication, mentor assignment, and comprehensive admin panel.

## 📋 Features Implemented

### ✅ **Student Features**
- **Student Login** - Secure login with email and password
- **Student Signup** - Register with automatic admin approval workflow
- **Forgot Password** - Password recovery with verification code
- **Auto Mentor Assignment** - Randomly assigned mentor on signup approval
- **Student Dashboard** - Shows assigned mentor details and academic progress

### ✅ **Mentor Features**
- **Mentor Login** - Secure access to mentor dashboard
- **Mentor Dashboard** - View assigned students and manage sessions
- **Student Management** - Monitor student progress

### ✅ **Admin Panel Features**
- **Dashboard Tab** - View system statistics (total users, students, mentors, pending requests)
- **Signup Requests Tab** - Review and approve/reject student signup requests
- **Mentor Management Tab**
  - Add new mentors with name, designation, email, and password
  - View all mentors list
  - Delete mentors
  - Icon-based interface
- **Student Management Tab**
  - Add new students manually
  - Assign mentors to students
  - View all students
  - Delete students
  - Bulk operations

### ✅ **Authentication Features**
- **Role-Based Access** - Separate flows for Student, Mentor, and Admin
- **Password Visibility Toggle** - Show/hide password feature
- **Form Validation** - Client-side validation for all forms
- **Error Messages** - Clear error feedback for users
- **Success Messages** - Confirmation messages for actions
- **Forgot Password Flow** - Email verification with reset code

## 🚀 Getting Started

### Installation

1. **Download the files:**
   - `index.html`
   - `style.css`
   - `script.js`

2. **Place in your web directory:**
   ```
   your-project/
   ├── index.html
   ├── style.css
   └── script.js
   ```

3. **Open in browser:**
   - Simply open `index.html` in your web browser
   - No server setup required for basic testing

## 📱 Page Navigation

```
Role Selection
├── Student Role
│   ├── Login
│   │   ├── Forgot Password → Reset Password
│   │   └── Create Account → Signup (Pending Approval)
│   └── Dashboard (After Approval)
│
├── Mentor Role
│   ├── Login
│   └── Dashboard
│
└── Admin Role
    ├── Login (Email: admin@example.com, Password: admin123)
    ├── Dashboard
    ├── Signup Requests (Approve/Reject)
    ├── Mentor Management (Add/Delete)
    └── Student Management (Add/Delete with Mentor Assignment)
```

## 🎯 Key Workflows

### Student Signup Flow
1. Click "Student" on role selection
2. Click "Create Account" on login page
3. Fill in: Name, Email, Password, Confirm Password
4. Submit signup request
5. Admin reviews and approves
6. Student receives approval notification
7. Mentor is automatically assigned (random from available mentors)
8. Student can now login

### Student Login with Auto Mentor Assignment
1. Select "Student" role
2. Enter email and password
3. Login successful
4. If no mentor assigned, one is randomly assigned from available mentors
5. Dashboard shows assigned mentor details

### Admin Adding Mentor
1. Select "Admin" role
2. Login with: admin@example.com / admin123
3. Go to "Mentor Management" tab
4. Click "Add Mentor" button
5. Fill form:
   - Mentor Name
   - Designation
   - Email
   - Password
6. Click "Add Mentor"
7. New mentor appears in list

### Admin Adding Student
1. Go to "Student Management" tab
2. Click "Add Student" button
3. Fill form:
   - Student Name
   - Email
   - Password
   - Select Mentor from dropdown
4. Click "Add Student"
5. New student appears in list

### Admin Approving Signup Request
1. Go to "Signup Requests" tab
2. View pending requests
3. Click "Approve" to approve
   - Student is automatically assigned a random mentor
4. Click "Reject" to reject the request

### Forgot Password Flow
1. On login page, click "Forgot Password?"
2. Enter registered email
3. Receive verification code (displayed on screen)
4. Enter new password
5. Confirm new password
6. Password reset complete

## 🔑 Default Credentials

### Admin Access
- **Email:** admin@example.com
- **Password:** admin123

### Demo Student (Pre-loaded)
- **Email:** john@student.edu
- **Password:** password123

### Demo Mentors (Pre-loaded)
1. **Dr. Sarah Johnson** - sarah@mentor.edu
2. **Prof. James Williams** - james@mentor.edu
3. **Dr. Emily Davis** - emily@mentor.edu

## 🎨 Design Features

- **Modern Gradient UI** - Beautiful purple, orange, and green gradients
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Smooth Animations** - Slide and fade transitions
- **Card-Based Layout** - Clean, organized card components
- **Color-Coded Elements** - Purple (primary), Orange (mentor), Green (success), Red (danger)
- **Font Awesome Icons** - Professional icon set throughout
- **Progress Bars** - Visual progress indicators
- **Status Badges** - Color-coded status indicators

## 📊 Form Validation

All forms include validation for:
- **Name:** Minimum 2 characters
- **Email:** Valid email format, no duplicates
- **Password:** Minimum 6 characters, must match confirmation
- **Mentor:** Must be selected from dropdown

## 💾 Data Management

### In-Memory Storage
Currently, all data is stored in JavaScript arrays:
- `students` - Array of student objects
- `mentors` - Array of mentor objects
- `signupRequests` - Array of signup request objects

### Sample Data Structure

**Student Object:**
```javascript
{
  id: 1,
  name: 'John Doe',
  email: 'john@student.edu',
  password: 'password123',
  status: 'approved',
  mentor: 'Dr. Sarah Johnson'
}
```

**Mentor Object:**
```javascript
{
  id: 1,
  name: 'Dr. Sarah Johnson',
  email: 'sarah@mentor.edu',
  password: 'password123',
  designation: 'Senior Professor'
}
```

**Signup Request Object:**
```javascript
{
  id: 1234567890,
  name: 'Jane Smith',
  email: 'jane@student.edu',
  password: 'password123',
  timestamp: '12/11/2024, 10:30:00 AM',
  status: 'pending'
}
```

## 🔒 Security Notes

### Current Implementation (Frontend Only)
- ⚠️ Passwords are stored in plain text (for demo only)
- ⚠️ No HTTPS encryption
- ⚠️ No backend validation
- ⚠️ Data resets on page refresh

### For Production, Implement:
1. **Backend API** - Node.js/Python/Java server
2. **Password Hashing** - bcrypt, Argon2, or PBKDF2
3. **JWT Tokens** - Secure authentication tokens
4. **Database** - MongoDB, PostgreSQL, MySQL
5. **HTTPS** - Secure connections
6. **CORS** - Cross-origin request handling
7. **Input Validation** - Server-side validation
8. **Rate Limiting** - Prevent brute force attacks

## 🛠️ Customization

### Change Colors
Edit CSS variables in `style.css`:
```css
:root {
    --primary-color: #8B5CF6;
    --accent-orange: #F59E0B;
    --accent-green: #10B981;
    /* ... other colors ... */
}
```

### Change Admin Password
In `script.js`, find and update:
```javascript
if (email === 'admin@example.com' && password === 'admin123') {
    // Change password here
}
```

### Add More Mentors
In `script.js`, add to the mentors array:
```javascript
let mentors = [
    // ... existing mentors ...
    { 
        id: 4, 
        name: 'Dr. New Mentor', 
        email: 'new@mentor.edu', 
        password: 'password123', 
        designation: 'Professor' 
    }
];
```

### Add More Students
In `script.js`, add to the students array:
```javascript
let students = [
    // ... existing students ...
    { 
        id: 2, 
        name: 'Jane Smith', 
        email: 'jane@student.edu', 
        password: 'password123', 
        status: 'approved', 
        mentor: 'Dr. Sarah Johnson' 
    }
];
```

## 📱 Responsive Breakpoints

- **Desktop:** 1024px and above
- **Tablet:** 768px - 1023px
- **Mobile:** 480px - 767px
- **Small Mobile:** Below 480px

## 🐛 Common Issues & Solutions

### Issue: Pages not displaying
**Solution:** Ensure all three files (index.html, style.css, script.js) are in the same directory

### Issue: Styles not loading
**Solution:** Check that style.css is in the same folder and path is correct

### Issue: Scripts not working
**Solution:** Check browser console (F12) for JavaScript errors

### Issue: Data not persisting after refresh
**Solution:** This is expected - data is only stored in memory. Connect to a backend database for persistence

## 🔄 Integration with Backend

### API Endpoints Needed

1. **Authentication**
   - POST /api/auth/login - Authenticate users
   - POST /api/auth/signup - Create student signup request
   - POST /api/auth/forgot-password - Send reset code
   - POST /api/auth/reset-password - Reset password

2. **Admin Management**
   - GET /api/admin/stats - Get dashboard statistics
   - GET /api/admin/signup-requests - Get pending requests
   - POST /api/admin/signup-requests/:id/approve - Approve request
   - POST /api/admin/signup-requests/:id/reject - Reject request
   - GET /api/admin/mentors - Get all mentors
   - POST /api/admin/mentors - Add mentor
   - DELETE /api/admin/mentors/:id - Delete mentor
   - GET /api/admin/students - Get all students
   - POST /api/admin/students - Add student
   - DELETE /api/admin/students/:id - Delete student

### How to Connect Backend

1. Update the API calls in `script.js`
2. Replace array operations with fetch/axios calls
3. Implement proper error handling
4. Add authentication token management

## 📚 File Structure

```
learning-management-system/
├── index.html          # HTML structure
├── style.css           # Styling and layouts
├── script.js           # JavaScript functionality
└── README.md          # Documentation
```

## 🎓 Learning Resources

- **HTML:** https://developer.mozilla.org/en-US/docs/Web/HTML
- **CSS:** https://developer.mozilla.org/en-US/docs/Web/CSS
- **JavaScript:** https://developer.mozilla.org/en-US/docs/Web/JavaScript
- **Font Awesome:** https://fontawesome.com/
- **Responsive Design:** https://web.dev/responsive-web-design-basics/

## 📝 Changelog

### Version 1.0.0 (Current)
- ✅ Student login and signup
- ✅ Forgot password functionality
- ✅ Admin panel with dashboard
- ✅ Mentor management (add/delete)
- ✅ Student management (add/delete with mentor assignment)
- ✅ Signup request approval system
- ✅ Auto mentor assignment (random)
- ✅ Responsive design
- ✅ Form validation

## 🚀 Future Enhancements

- [ ] Backend API integration
- [ ] Email notifications
- [ ] Real-time notifications
- [ ] Student performance analytics
- [ ] Messaging system
- [ ] File uploads
- [ ] Assessment/Quiz system
- [ ] Certificate generation
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Two-factor authentication
- [ ] Role-based access control (RBAC)

## 📄 License

This Learning Management System frontend is provided as-is for educational and commercial use.

## 💬 Support

For issues or questions:
1. Check the troubleshooting section
2. Review browser console for errors (F12)
3. Verify file paths and dependencies
4. Check that all three files are present

## 🎉 Ready to Use!

The system is fully functional and ready to use. For production deployment, ensure to:
- Set up a backend server
- Implement proper authentication
- Use HTTPS
- Store data in a database
- Add comprehensive error handling
- Implement security best practices

---

**Version:** 1.0.0  
**Last Updated:** February 2024  
**Status:** ✅ Fully Functional
#   D r o p S h i e l d  
 #   D r o p S h i e l d  
 