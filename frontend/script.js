// ================= GLOBAL =================
const API_BASE = "http://127.0.0.1:5000/api";
let currentRole = null;
let currentUser = null;

// ================= PREMIUM TOAST SYSTEM =================
function showToast(title, message, type = "success") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    const iconMap = {
        success: "fa-check-circle",
        error: "fa-exclamation-circle",
        warning: "fa-exclamation-triangle",
        info: "fa-info-circle"
    };

    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${iconMap[type] || 'fa-info-circle'}"></i>
        </div>
        <div class="toast-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
    `;

    container.appendChild(toast);

    // Fade in
    setTimeout(() => toast.classList.add("active"), 10);

    // Auto remove after 4s
    setTimeout(() => {
        toast.classList.remove("active");
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}


// ================= PAGE CONTROL =================
function hideAllPages() {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.querySelectorAll(".login-container").forEach(p => p.classList.remove("active"));
}

function showPage(id) {
    hideAllPages();
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
}


// ================= DATE =================
function updateDates() {
    const dateString = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

    const ids = ["adminDate", "studentDate", "mentorDate"];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = dateString;
    });
}


// ================= ROLE SELECTION =================
function selectRole(role) {
    currentRole = role;

    document.getElementById("roleSelectionPage").style.display = "none";
    showPage("loginPage");

    const roleText = document.getElementById("roleText");
    const roleIndicator = document.getElementById("roleIndicator");

    roleText.textContent =
        role.charAt(0).toUpperCase() + role.slice(1);

    // 🔥 THIS FIXES COLOR
    roleIndicator.className = "role-indicator " + role;

    const signupLink = document.getElementById("studentSignupLink");
    signupLink.style.display =
        role === "student" ? "inline-flex" : "none";
}


function goBackToRoleSelection() {
    hideAllPages();
    document.getElementById("roleSelectionPage").style.display = "flex";
}


// ================= PASSWORD TOGGLE =================
function togglePassword(id) {
    const input = document.getElementById(id);
    if (!input) return;
    input.type = input.type === "password" ? "text" : "password";
}


// ================= ERROR DISPLAY =================
function showError(message, id = "loginError") {
    const errorBox = document.getElementById(id);
    if (!errorBox) return;

    errorBox.textContent = message;
    errorBox.classList.remove("hidden");

    setTimeout(() => {
        errorBox.classList.add("hidden");
    }, 3000);
}


// ================= LOGIN =================
async function handleLogin(e) {
    e.preventDefault();

    if (!currentRole) {
        showError("Please select a role first");
        return;
    }

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const res = await fetch(`${API_BASE}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role: currentRole, email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            showError(data.message);
            return;
        }

        currentUser = data.user;

        if (currentRole === "admin") loadAdminDashboard();
        if (currentRole === "student") loadStudentDashboard();
        if (currentRole === "mentor") loadMentorDashboard();

    } catch (error) {
        showError("Server not reachable");
    }
}


// ================= STUDENT SIGNUP =================
async function handleStudentSignup(e) {
    e.preventDefault();

    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("signupConfirmPassword").value;

    // Clear old messages
    document.getElementById("signupError").classList.add("hidden");
    document.getElementById("signupSuccess").classList.add("hidden");

    if (password !== confirm) {
        showError("Passwords do not match", "signupError");
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/student/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            showError(data.message, "signupError");
            return;
        }

        // ✅ Show Success Message
        const successBox = document.getElementById("signupSuccess");
        successBox.textContent = "Signup request sent successfully! Waiting for admin approval.";
        successBox.classList.remove("hidden");

        // Clear form
        document.getElementById("studentSignupForm").reset();

        // Redirect after 2.5 seconds
        setTimeout(() => {
            goToStudentLogin();
        }, 2500);

    } catch (error) {
        showError("Server not reachable", "signupError");
    }
}

function openStudentSignup() {
    showPage("studentSignupPage");
}

function goToStudentLogin() {
    showPage("loginPage");
}


// ================= FORGOT PASSWORD =================
function goToForgotPassword() {
    showPage("forgotPasswordPage");
}

async function handleForgotPassword(e) {
    e.preventDefault();
    const email = document.getElementById("forgotEmail").value;
    
    // UI Feedback
    const errorBox = document.getElementById("forgotError");
    const successBox = document.getElementById("forgotSuccess");
    errorBox.classList.add("hidden");
    successBox.classList.add("hidden");

    try {
        // Mocking the reset functionality for Phase 1 as no backend exists yet
        // A complete implementation will be added in upcoming phases
        setTimeout(() => {
            successBox.textContent = "If the email is registered, a reset link has been sent.";
            successBox.classList.remove("hidden");
            document.getElementById("forgotPasswordForm").reset();
            
            // Auto transition to reset page for flow demo (Phase 1 placeholder)
            setTimeout(() => {
                showPage("resetPasswordPage");
            }, 2500);
        }, 1000);
    } catch(err) {
        showError("Server error", "forgotError");
    }
}

async function handleResetPassword(e) {
    e.preventDefault();
    const newPassword = document.getElementById("newPassword").value;
    const confirmNewPassword = document.getElementById("confirmNewPassword").value;

    const errorBox = document.getElementById("resetError");
    const successBox = document.getElementById("resetSuccess");
    errorBox.classList.add("hidden");
    successBox.classList.add("hidden");

    if (newPassword !== confirmNewPassword) {
        showError("Passwords do not match", "resetError");
        return;
    }

    // Mocking update password success for Phase 1
    setTimeout(() => {
        successBox.textContent = "Password updated successfully!";
        successBox.classList.remove("hidden");
        document.getElementById("resetPasswordForm").reset();
        
        setTimeout(() => {
            goToStudentLogin();
        }, 2000);
    }, 1000);
}

// ================= ADMIN DASHBOARD =================
async function loadAdminDashboard() {
    showPage("adminDashboard");
    updateDates();
    await loadAdminStats();
    await loadMentors();
    await loadStudents();
    await loadSignupRequests();
}


// ================= ADMIN STATS =================
async function loadAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`);
    const data = await res.json();

    document.getElementById("totalStudents").textContent = data.data.total_students;
    document.getElementById("totalMentors").textContent = data.data.total_mentors;
    document.getElementById("pendingRequests").textContent = data.data.pending_requests;
    document.getElementById("totalUsers").textContent = data.data.total_users;
}


// ================= TAB SWITCH =================
function switchAdminTab(tabName, btn) {
    document.querySelectorAll(".tab-content").forEach(tab =>
        tab.classList.remove("active")
    );

    document.querySelectorAll(".tab-btn").forEach(button =>
        button.classList.remove("active")
    );

    document.getElementById(tabName + "Tab").classList.add("active");
    if (btn) btn.classList.add("active");
}


// ================= SIGNUP REQUESTS =================
async function loadSignupRequests() {
    const res = await fetch(`${API_BASE}/admin/signup-requests`);
    const data = await res.json();

    const container = document.getElementById("signupRequestsList");
    container.innerHTML = "";

    if (data.length === 0) {
        container.innerHTML = "<p>No pending requests</p>";
        return;
    }

    data.forEach(r => {
        container.innerHTML += `
            <div class="request-item">
                <div>
                    <h4>${r.name}</h4>
                    <p>${r.email}</p>
                </div>
                <div>
                    <button class="btn-approve" onclick="approveStudent('${r._id}')">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button class="btn-reject" onclick="rejectStudent('${r._id}')">
                        <i class="fas fa-times"></i> Reject
                    </button>
                </div>
            </div>
        `;
    });
}

async function approveStudent(id) {
    await fetch(`${API_BASE}/admin/signup-requests/${id}/approve`, { method: "POST" });
    await loadSignupRequests();
    await loadStudents();
    await loadAdminStats();
}

async function rejectStudent(id) {
    await fetch(`${API_BASE}/admin/signup-requests/${id}/reject`, { method: "POST" });
    await loadSignupRequests();
    await loadAdminStats();
}


// ================= LOAD MENTORS =================
async function loadMentors() {
    const res = await fetch(`${API_BASE}/admin/mentors`);
    const data = await res.json();

    const container = document.getElementById("mentorsList");
    const select = document.getElementById("studentMentorSelect");

    container.innerHTML = "";
    if (select) select.innerHTML = '<option value="">Select Mentor</option>';

    data.forEach(m => {
        container.innerHTML += `
            <div class="user-item">
                <h4>${m.name}</h4>
                <p>${m.designation} • ${m.email}</p>
            </div>
        `;

        if (select) {
            select.innerHTML += `<option value="${m.name}">${m.name}</option>`;
        }
    });
}


// ================= LOAD STUDENTS =================
async function loadStudents() {
    const res = await fetch(`${API_BASE}/admin/students`);
    const data = await res.json();

    const container = document.getElementById("studentsList");
    container.innerHTML = "";

    data.forEach(s => {
        container.innerHTML += `
            <div class="user-item">
                <h4>${s.name}</h4>
                <p>${s.email} • ${s.status}</p>
            </div>
        `;
    });
}


// ================= STUDENT DASHBOARD =================
async function loadStudentDashboard() {

    showPage("studentDashboard");
    updateDates();

    checkDailyUpdate();

    try {

        // ================= LOAD STUDENT DATA =================
        const res = await fetch(
            `${API_BASE}/student/data?email=${currentUser.email}`
        );

        const data = await res.json();

        if (!res.ok) {
            console.error("Failed to load student data");
            return;
        }

        // ================= BASIC INFO =================
        document.getElementById("studentName").textContent =
            data.data.name;

        document.getElementById("studentGPA").textContent =
            data.data.gpa;

        document.getElementById("studentAttendance").textContent =
            data.data.attendance + "%";

        document.getElementById("mentorNameDisplay").textContent =
            data.data.mentor || "Not Assigned";

        document.getElementById("mentorDesignationDisplay").textContent =
            data.data.mentor_designation || "";

        document.getElementById("mentorEmailDisplay").textContent =
            data.data.mentor_email || "";

        document.getElementById("gpaProgress").style.width =
            (data.data.gpa / 4 * 100) + "%";

        document.getElementById("attendanceProgress").style.width =
            data.data.attendance + "%";

        document.getElementById("studentAvatar").textContent =
            data.data.name.charAt(0).toUpperCase();


        // ================= LOAD LAST RISK =================
        const riskRes = await fetch(
            `${API_BASE}/student/last-risk?email=${currentUser.email}`
        );

        if (riskRes.ok) {

            const riskData = await riskRes.json();

            if (riskData.risk) {

                const academicElement =
                    document.getElementById("studentRisk");

                const finalElement =
                    document.getElementById("finalRisk");

                academicElement.textContent =
                    riskData.risk + " Risk (" + riskData.risk_score + "%)";

                finalElement.textContent =
                    riskData.risk + " Risk";

                academicElement.style.fontWeight = "700";
                finalElement.style.fontWeight = "700";

                if (riskData.risk === "High") {
                    academicElement.style.color = "#EF4444";
                    finalElement.style.color = "#EF4444";
                }
                else if (riskData.risk === "Medium") {
                    academicElement.style.color = "#F59E0B";
                    finalElement.style.color = "#F59E0B";
                }
                else {
                    academicElement.style.color = "#10B981";
                    finalElement.style.color = "#10B981";
                }
            }
        }

        // ================= PHASE 3: LOAD GAMIFICATION & WELLNESS =================
        await loadGamificationStatus();
        await loadWellnessSuggestions();

    }
    catch (error) {
        console.error("Error loading dashboard:", error);
    }
}


// ================= MENTOR DASHBOARD =================
async function loadMentorDashboard() {

    showPage("mentorDashboard");
    updateDates();

    try {

        // ================= LOAD STATS =================
        const statsRes = await fetch(
            `${API_BASE}/mentor/stats?email=${currentUser.email}`
        );

        const statsData = await statsRes.json();

        if (statsRes.ok) {

            document.getElementById("mentorTotalStudents").textContent =
                statsData.total_students;

            document.getElementById("mentorHighRiskCount").textContent =
                statsData.high_risk_count;
        }

        // ================= LOAD ALERTS & RISK DATA =================
        const alertRes = await fetch(
            `${API_BASE}/mentor/alerts?email=${currentUser.email}`
        );

        const alertData = await alertRes.json();

        // 1. Render Academic Risk List (persistent)
        const academicContainer = document.getElementById("mentorAlertsContainer");
        academicContainer.innerHTML = "";
        
        if (!alertData.high_risk_students || alertData.high_risk_students.length === 0) {
            academicContainer.innerHTML = `
                <div class="alert alert-success">
                    <i class="fas fa-check-circle"></i>
                    <div>
                        <strong>All Students Stable</strong>
                        <p>No high-risk academic flags detected.</p>
                    </div>
                </div>
            `;
        } else {
            alertData.high_risk_students.forEach(student => {
                academicContainer.innerHTML += `
                    <div class="alert alert-danger" style="margin-bottom:10px;">
                        <i class="fas fa-user-graduate"></i>
                        <div>
                            <strong>${student.name}</strong>
                            <p>Academic Risk: ${student.risk}</p>
                        </div>
                    </div>
                `;
            });
        }
        
        // 2. Render Unread AI Alerts (Dismissible)
        if (alertData.alerts && alertData.alerts.length > 0) {
            alertData.alerts.forEach(alert => {
                const alertDiv = document.createElement("div");
                alertDiv.className = "alert alert-warning";
                alertDiv.style.marginBottom = "10px";
                alertDiv.style.borderLeft = "5px solid #F59E0B";
                alertDiv.style.transition = "all 0.4s ease";
                alertDiv.innerHTML = `
                    <i class="fas fa-bell"></i>
                    <div style="flex:1;">
                        <strong>AI Alert: ${alert.student_name}</strong>
                        <p>${alert.details}</p>
                    </div>
                    <button class="btn-icon" onclick="markAlertRead('${alert._id}', this)" style="padding:4px 8px; font-size:12px; background:#F59E0B; margin-left:10px;">
                        Mark Seen
                    </button>
                `;
                academicContainer.prepend(alertDiv);
            });
        }

        // ================= LOAD STUDENTS FOR DROPDOWN =================
        const studentsRes = await fetch(`${API_BASE}/admin/students`);
        const studentsData = await studentsRes.json();

        const select = document.getElementById("mentorStudentSelect");
        select.innerHTML = '<option value="">Select Student</option>';

        studentsData.forEach(s => {
            if (s.mentor === currentUser.name) {
                select.innerHTML += `
                    <option value="${s.email}">
                        ${s.name}
                    </option>
                `;
            }
        });

        // ================= PHASE 4: BEHAVIORAL INSIGHTS =================
        await loadMentorInsights();

    } catch (error) {
        console.error("Error loading mentor dashboard:", error);
    }
}

async function loadMentorInsights() {
    try {
        const res = await fetch(`${API_BASE}/mentor/behavioral-insights`);
        if (res.ok) {
            const data = await res.json();
            const container = document.getElementById("mentorInsightsContainer");
            container.innerHTML = "";
            if (!data.insights || data.insights.length === 0) {
                 container.innerHTML = `<p style="padding:15px;">No insights generated yet.</p>`;
                 return;
            }
            
            data.insights.forEach(insight => {
                 let bgColor = insight.final_insight.includes("HIGHLY RECOMMENDED") ? "#FEF2F2" : "#F0FDF4";
                 let bdColor = insight.final_insight.includes("HIGHLY RECOMMENDED") ? "#EF4444" : "#10B981";
                 
                 container.innerHTML += `
                    <div style="padding:15px; margin-bottom:10px; border-left:4px solid ${bdColor}; background-color:${bgColor}; border-radius:4px;">
                        <strong>${insight.student_email}</strong><br/>
                        <span style="font-size:0.9em;">${insight.final_insight}</span>
                        <div style="font-size:0.8em; color:#6B7280; margin-top:5px;">${new Date(insight.generated_at).toLocaleString()}</div>
                    </div>
                 `;
            });
        }
    } catch(err) {
        console.error("Failed to load mentor insights", err);
    }
}

async function markAlertRead(alertId, btn) {
    try {
        const res = await fetch(`${API_BASE}/mentor/mark-alert-read`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ alert_id: alertId })
        });
        
        if (res.ok) {
            const alertDiv = btn.closest(".alert");
            alertDiv.style.opacity = "0";
            alertDiv.style.transform = "translateX(20px)";
            setTimeout(() => {
                alertDiv.remove();
                showToast("System Updated", "Alert marked as viewed.", "info");
            }, 400);
        }
    } catch(err) {
        console.error("Failed to mark alert read", err);
    }
}

// ================= LOAD SELECTED STUDENT TREND =================

async function loadSelectedStudentTrend() {

    const email =
        document.getElementById("mentorStudentSelect").value;

    if (!email) return;

    const res = await fetch(
        `${API_BASE}/mentor/student-trend?email=${email}`
    );

    const data = await res.json();

    if (res.ok && data.trend) {
        loadRiskTrendChart(data.trend);
    }
}

// ================= ADD MENTOR =================
async function handleAddMentor(e) {
    e.preventDefault();   // 🔥 VERY IMPORTANT (prevents page refresh)

    const name = document.getElementById("mentorName").value;
    const designation = document.getElementById("mentorDesignation").value;
    const email = document.getElementById("mentorEmail").value;
    const password = document.getElementById("mentorPassword").value;

    try {
        const res = await fetch(`${API_BASE}/admin/add-mentor`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, designation, email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            showError(data.message);
            return;
        }

        // Clear form
        document.getElementById("mentorForm").reset();

        // Reload mentor list
        await loadMentors();
        await loadAdminStats();

    } catch (error) {
        showError("Server error");
    }
}

// ================= LOGOUT =================
function logout() {
    currentUser = null;
    currentRole = null;
    hideAllPages();
    document.getElementById("roleSelectionPage").style.display = "flex";
    document.getElementById("roleIndicator").className = "role-indicator";
    document.getElementById("roleText").textContent = "Select Role";

}


// ================= ADD STUDENT FORM =================
function openStudentForm() {
    document.getElementById("addStudentForm").style.display = "block";
}

function closeStudentForm() {
    document.getElementById("addStudentForm").style.display = "none";
}

// ================= HANDLE ADD STUDENT =================
async function handleAddStudent(e) {
    e.preventDefault();

    const name = document.getElementById("studentNameAdmin").value;
    const email = document.getElementById("studentEmailAdmin").value;
    const password = document.getElementById("studentPasswordAdmin").value;

    try {
        const res = await fetch(`${API_BASE}/admin/add-student`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || "Failed to add student");
            return;
        }

        // Clear form and close UI
        document.getElementById("studentForm").reset();
        closeStudentForm();

        // Reload lists and stats
        await loadStudents();
        await loadAdminStats();

    } catch (error) {
        alert("Server error while adding student.");
    }
}

// ================= LOAD MENTAL HEALTH QUESTIONS =================
async function loadMentalHealthQuestions() {

    showPage("mentalHealthPage");
    updateDates();

    try {
        const res = await fetch(`${API_BASE}/student/generate-questions`);
        const data = await res.json();

        if (!res.ok) {
            console.error("Failed to load questions");
            return;
        }

        const container = document.getElementById("questionsContainer");

        if (!container) {
            console.error("questionsContainer not found!");
            return;
        }

        container.innerHTML = "";

        data.questions.forEach((q, index) => {

            container.innerHTML += `
                <div class="question-card">
                    <p class="question-text">
                        ${index + 1}. ${q}
                    </p>

                    <div class="radio-group">

                        ${createRadioOption(index, 1, "Never")}
                        ${createRadioOption(index, 2, "Rarely")}
                        ${createRadioOption(index, 3, "Sometimes")}
                        ${createRadioOption(index, 4, "Often")}
                        ${createRadioOption(index, 5, "Always")}

                    </div>
                </div>
            `;
        });

    } catch (error) {
        console.error("Error loading questions:", error);
    }
}


async function submitMentalHealthAnswers(event) {

    if (event) event.preventDefault();

    const questionCards =
        document.querySelectorAll("#questionsContainer .question-card");

    if (questionCards.length === 0) {
        alert("Please load questions first.");
        return;
    }

    let total = 0;
    let answeredCount = 0;

    questionCards.forEach((card, index) => {

        const selected =
            document.querySelector(`input[name="question${index}"]:checked`);

        if (selected) {
            total += parseInt(selected.value);
            answeredCount++;
        }
    });

    if (answeredCount !== questionCards.length) {
        alert("Please answer all questions.");
        return;
    }

    // ================= CALCULATE STRESS SCORE =================
    const average = total / answeredCount;
    const stressScore = Math.round(average * 20);

    try {

        // ================= GET STUDENT DATA =================
        const studentRes = await fetch(
            `${API_BASE}/student/data?email=${currentUser.email}`
        );

        const studentData = await studentRes.json();

        if (!studentRes.ok) {
            alert("Failed to fetch student data");
            return;
        }

        // ================= GET DAILY VALUES =================
        const assignments = studentData.data.assignments || 5;
        const studyHours = studentData.data.study_hours || 2;
        const sleepHours = studentData.data.sleep_hours || 6;

        // ================= CALL AI MODEL =================
        const res = await fetch(`${API_BASE}/student/predict-risk`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: currentUser.email,
                attendance: studentData.data.attendance,
                gpa: studentData.data.gpa,
                assignments: parseInt(assignments),
                stress_score: stressScore,
                sleep_hours: parseFloat(sleepHours),
                study_hours: parseFloat(studyHours)
            })
        });

        const data = await res.json();

        if (!res.ok) {
            alert("Failed to calculate risk");
            return;
        }

        // ================= UPDATE ACADEMIC RISK CARD =================
        const academicElement = document.getElementById("studentRisk");

        academicElement.textContent =
            data.risk + " Risk (" + data.risk_score + "%)";

        academicElement.style.fontWeight = "700";

        if (data.risk === "High") {
            academicElement.style.color = "#EF4444";
        }
        else if (data.risk === "Medium") {
            academicElement.style.color = "#F59E0B";
        }
        else {
            academicElement.style.color = "#10B981";
        }

        // ================= DISPLAY FINAL RISK =================
        const finalElement = document.getElementById("finalRisk");

        finalElement.textContent =
            data.risk + " Risk (" + data.risk_score + "%)";

        finalElement.style.fontWeight = "700";

        if (data.risk === "High") {
            finalElement.style.color = "#EF4444";
            addAIAlert("High overall dropout risk detected. Mentor alerted.");
        }
        else if (data.risk === "Medium") {
            finalElement.style.color = "#F59E0B";
            addAIAlert("Moderate risk detected. Maintain good study habits.");
        }
        else {
            finalElement.style.color = "#10B981";
            addAIAlert("Low dropout risk. Keep performing well!");
        }

        alert("Mental Health Assessment Submitted Successfully!");

        // ================= RETURN TO DASHBOARD =================
        showPage("studentDashboard");

    } catch (error) {
        console.error("Prediction error:", error);
        alert("Something went wrong while calculating risk.");
    }
}

function addAIAlert(message) {

    const container = document.getElementById("alertContainer");

    container.innerHTML = `
        <div class="alert alert-warning">
            <i class="fas fa-exclamation-circle"></i>
            <div class="alert-content">
                <h4>AI Alert</h4>
                <p>${message}</p>
            </div>
        </div>
    `;
}

function createRadioOption(questionIndex, value, label) {
    return `
        <label class="radio-option">
            <input type="radio"
                   name="question${questionIndex}"
                   value="${value}"
                   required>
            <span>${label}</span>
        </label>
    `;
}

// ================= LOAD MENTAL HEALTH HISTORY =================

async function loadMentalHistory() {

    // 🔥 STEP 1: SHOW HISTORY PAGE
    console.log("History button clicked");
    showPage("mentalHistoryPage");

    try {
        const res = await fetch(
            `${API_BASE}/student/mental-history?email=${currentUser.email}`
        );

        const data = await res.json();

        if (!res.ok) {
            console.error("Failed to load history");
            return;
        }

        const container = document.getElementById("historyContainer");
        container.innerHTML = "";

        // 🔥 If no records
        if (!data.history || data.history.length === 0) {
            container.innerHTML = `
                <div class="empty-history">
                    No mental health assessments yet.
                </div>
            `;
            return;
        }

        // 🔥 Display records
        data.history.forEach(record => {
            const div = document.createElement("div");
            div.className = "history-card";

            div.innerHTML = `
                <div class="history-header">
                    <span>${new Date(record.created_at).toLocaleString()}</span>
                    <span class="history-risk ${record.final_risk.toLowerCase()}">
                        ${record.final_risk} Risk
                    </span>
                </div>

                <div class="history-body">
                    <p><strong>Risk Score:</strong> ${record.risk_score}%</p>
                    <p><strong>Risk Level:</strong> ${record.final_risk}</p>
                </div>
            `;

            container.appendChild(div);
        });

    } catch (err) {
        console.error(err);
    }
}


// ================= LOAD RISK TREND CHART =================
function loadRiskTrendChart(trendData) {

    const ctx = document
        .getElementById("trendChart")
        .getContext("2d");

    // Destroy previous chart
    if (window.trendChartInstance) {
        window.trendChartInstance.destroy();
    }

    if (!trendData || trendData.length === 0) return;

    window.trendChartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: trendData.map(d => d.date),
            datasets: [{
                label: "Risk Score (%)",
                data: trendData.map(d => d.risk_score),

                borderWidth: 4,
                tension: 0.4,
                fill: true,
                backgroundColor: "rgba(0,0,0,0.04)",

                pointRadius: 6,
                pointBorderWidth: 2,
                pointBorderColor: "#ffffff",

                // 🔥 Dynamic LINE segment color
                segment: {
                    borderColor: ctx => {

                        const previous = ctx.p0.parsed.y;
                        const current = ctx.p1.parsed.y;

                        if (current > previous) {
                            return "#EF4444"; // 🔴 Increase
                        }
                        else if (current < previous) {
                            return "#10B981"; // 🟢 Decrease
                        }
                        else {
                            return "#F59E0B"; // 🟡 Same
                        }
                    }
                }
            }]
        },
        options: {
            responsive: true,
            animation: {
                duration: 800
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {

                            const value = context.raw;
                            const index = context.dataIndex;

                            if (index === 0) {
                                return value + "%";
                            }

                            const prev = trendData[index - 1].risk_score;

                            if (value > prev) {
                                return "↑ " + value + "% (Increased)";
                            }
                            else if (value < prev) {
                                return "↓ " + value + "% (Decreased)";
                            }
                            else {
                                return value + "% (No Change)";
                            }
                        }
                    }
                }
            },
            scales: {
                y: {
                    min: 0,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + "%";
                        }
                    }
                }
            }
        }
    });
}
// ================= PHASE 3 & 4: GAMIFICATION =================

async function loadGamificationStatus() {
    try {
        const res = await fetch(`${API_BASE}/gamification/status?email=${currentUser.email}`);
        if(res.ok) {
            const status = await res.json();
            document.getElementById("studentLevel").textContent = `Level ${status.level}`;
            document.getElementById("studentPoints").textContent = `${status.points} pts`;
            const streakSpan = document.getElementById("studentStreak");
            if (streakSpan) {
                streakSpan.textContent = status.streak;
            }
        }
    } catch(err) {
        console.error("Failed to load gamification status", err);
    }
}

// ================= PHASE 3: WELLNESS SUGGESTIONS =================

async function loadWellnessSuggestions() {
    try {
        const res = await fetch(`${API_BASE}/student/wellness-suggestions?email=${currentUser.email}`);
        if(res.ok) {
            const data = await res.json();
            const list = document.getElementById("wellnessSuggestionsList");
            list.innerHTML = "";
            if (data.suggestions && data.suggestions.length > 0) {
                data.suggestions.forEach(suggestion => {
                    list.innerHTML += `<li style="margin-bottom:8px;"><i class="fas fa-check-circle" style="color:#10B981; margin-right:5px;"></i> ${suggestion}</li>`;
                });
            } else {
                list.innerHTML = "<li>Keep up the good work!</li>";
            }
        }
    } catch(err) {
        console.error("Failed to load wellness suggestions", err);
    }
}

// ================= PHASE 3: RORSCHACH TEST =================

async function loadRorschachTest() {
    showPage("rorschachTestPage");
    updateDates();
    document.getElementById("rorschachInput").value = "";
    document.getElementById("rorschachFeedback").classList.add("hidden");
    
    // Generate new inkblot locally instead of fetching an image
    generateDynamicInkblot();
}

function generateDynamicInkblot() {
    const canvas = document.getElementById("inkblotCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Generate 30-50 random geometric "blobs"
    const numBlobs = Math.floor(Math.random() * 20) + 30;
    
    for (let i = 0; i < numBlobs; i++) {
        // We only generate coordinates for the left half of the canvas
        // and cluster them slightly towards the center line (width/2)
        const radius = Math.random() * 25 + 5; 
        const x = (width / 2) - (Math.random() * (width / 2.5)); 
        const y = (height / 2) + ((Math.random() - 0.5) * (height * 0.8));
        
        // Randomize ink density/opacity for watercolor effect
        const alpha = Math.random() * 0.5 + 0.5;
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
        
        // Draw left side
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw strictly mirrored right side (axis of symmetry)
        ctx.beginPath();
        ctx.arc(width - x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

async function submitRorschachResponse(e) {
    e.preventDefault();
    const responseText = document.getElementById("rorschachInput").value;
    const feedbackBox = document.getElementById("rorschachFeedback");
    
    // === INCORRECT CODE (Current) ===
    // // UI Loading state
    // feedbackBox.textContent = "AI is analyzing your response...";
    // feedbackBox.style.color = "#3B82F6";
    // feedbackBox.classList.remove("hidden");
    
    // === CORRECTED CODE ===
    const submitBtn = document.querySelector("#rorschachForm button[type='submit']");
    
    // UI Safe Loading state (Disable button to stop double-clicks)
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connecting...';
    
    // Hide old feedback to ensure fresh UI state
    feedbackBox.classList.add("hidden");
    
    try {
        const res = await fetch(`${API_BASE}/inkblot/analyze`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                 email: currentUser.email, 
                 response: responseText
            })
        });
        
        const data = await res.json();
        
        // === INCORRECT CODE ===
        // if(res.ok) { ... } else { ... }
        // } catch(err) { ... }
        
        // === CORRECTED CODE ===
        if(res.ok) {
            // ONLY SHOW SUCCESS HERE
            feedbackBox.innerHTML = `
                <strong>Analysis Complete:</strong><br/>
                Tone: ${data.analysis.emotional_tone} | Stress: ${data.analysis.stress_level}<br/>
                Keywords: ${data.analysis.keywords.join(", ")}
            `;
            feedbackBox.style.color = "#10B981";
            feedbackBox.classList.remove("hidden");
            
            // Auto claim gamification points
            await fetch(`${API_BASE}/gamification/update`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: currentUser.email, points: 25 })
            });
            
            setTimeout(() => {
                loadStudentDashboard();
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-search"></i> Analyze Response';
            }, 4000);
            
        } else {
            // Show exact backend error (like 503 Mongo Disconnect)
            feedbackBox.textContent = data.message || "Failed to analyze. Please try again.";
            feedbackBox.style.color = "#EF4444";
            feedbackBox.classList.remove("hidden");
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-search"></i> Analyze Response';
        }
    } catch(err) {
         feedbackBox.textContent = "Failed to reach servers. Check your connection.";
         feedbackBox.style.color = "#EF4444";
         feedbackBox.classList.remove("hidden");
         submitBtn.disabled = false;
         submitBtn.innerHTML = '<i class="fas fa-search"></i> Analyze Response';
    }
}

// ================= CHECK DAILY UPDATE =================

async function checkDailyUpdate() {

    try{

        const res = await fetch(
            `${API_BASE}/student/check-daily-update?email=${currentUser.email}`
        );

        const data = await res.json();

        if (data.updated===false) {
            showPage("dailyUpdatePage");
        }

    }catch(err){
        console.error("Daily update check failed",err);
    }
}

// ================= SUBMIT DAILY UPDATE =================

async function submitDailyUpdate(){

    try {

        const res = await fetch(`${API_BASE}/student/daily-update`,{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({
                email:currentUser.email,
                gpa:parseFloat(document.getElementById("dailyGpa").value),
                attendance:parseInt(document.getElementById("dailyAttendance").value),
                assignments:parseInt(document.getElementById("dailyAssignments").value),
                study_hours:parseFloat(document.getElementById("dailyStudy").value),
                sleep_hours:parseFloat(document.getElementById("dailySleep").value)
            })
        });

        if(!res.ok){
            showToast("Update Failed", "Failed to save your daily data", "error");
            return;
        }
        
        // Award points for Daily Update submission
        await fetch(`${API_BASE}/gamification/update`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: currentUser.email, points: 10 })
        });

        showToast("Achievement Unlocked", "Daily update saved! (+10 XP)", "success");

        loadStudentDashboard();

    } catch(err){
        console.error(err);
        showToast("Server Error", "Could not connect to the server", "error");
    }
}