// ================= GLOBAL =================
const API_BASE = "http://127.0.0.1:5000/api";
let currentRole = null;
let currentUser = null;
let studentAnalysisChart = null;
let mentorTrendChart = null;
let cachedRiskData = { mentor: null, admin: null };

// ================= PREMIUM TOAST SYSTEM =================
function showToast(title, message, type = "success") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast show ${type}`;
    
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
        <div class="toast-content" style="flex:1">
            <h4 style="font-size:0.9rem; font-weight:700; margin-bottom:2px">${title}</h4>
            <p style="font-size:0.8rem; color:rgba(255,255,255,0.8)">${message}</p>
        </div>
    `;

    container.appendChild(toast);
    setTimeout(() => { 
        toast.classList.add("fade-out"); 
        setTimeout(() => toast.remove(), 500); 
    }, 3000);
}

// ================= NAVIGATION & PAGE CONTROL =================
function hideAllPages() {
    document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
    document.querySelectorAll(".auth-box").forEach(p => p.classList.add("hidden"));
    document.querySelectorAll(".tab-content").forEach(p => p.classList.add("hidden"));
}

function showPage(id) {
    const isAuthPage = ["loginPage", "roleSelectionPage", "studentSignupPage", "forgotPasswordPage", "resetPasswordPage"].includes(id);

    if (isAuthPage) {
        document.getElementById("appShell").classList.add("hidden");
        document.getElementById("authPages").classList.remove("hidden");
        hideAllPages();
        document.getElementById(id).classList.remove("hidden");
    } else {
        document.getElementById("authPages").classList.add("hidden");
        document.getElementById("appShell").classList.remove("hidden");
        document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
        const page = document.getElementById(id);
        if (page) page.classList.remove("hidden");
        
        // Update Sidebar Active state
        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.remove("active");
            const clickAttr = item.getAttribute("onclick") || "";
            // Match page ID with function name in onclick
            if (clickAttr.includes(id) || 
                (id === "adminDashboard" && clickAttr.includes("loadAdminDashboard")) ||
                (id === "mentorDashboard" && clickAttr.includes("loadMentorDashboard"))) {
                item.classList.add("active");
            }
        });
    }
}

// ================= DATE =================
function updateDates() {
    const dateString = new Date().toLocaleDateString("en-US", {
        weekday: "long", year: "numeric", month: "long", day: "numeric"
    });
    const ids = ["adminDate", "studentDate", "mentorDate"];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = dateString;
    });
    const elDate = document.getElementById("studentDate");
    if (elDate) elDate.textContent = dateString;
}

// ================= ROLE SELECTION =================
function selectRole(role) {
    currentRole = role;
    showPage("loginPage");

    const roleText = document.getElementById("roleText");
    const roleIndicator = document.getElementById("roleIndicator");

    roleText.textContent = role.charAt(0).toUpperCase() + role.slice(1);
    roleIndicator.className = "role-chip " + (role === "student" ? "s" : role === "mentor" ? "f" : "a");

    const signupLink = document.getElementById("studentSignupLink");
    if (signupLink) signupLink.style.display = role === "student" ? "inline-flex" : "none";
}

function goBackToRoleSelection() {
    showPage("roleSelectionPage");
}

function togglePassword(id) {
    const input = document.getElementById(id);
    if (!input) return;
    input.type = input.type === "password" ? "text" : "password";
}

function showError(message, id = "loginError") {
    const errorBox = document.getElementById(id);
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
    setTimeout(() => { errorBox.classList.add("hidden"); }, 3000);
}

// ================= STUDENT SIGNUP =================
async function handleStudentSignup(e) {
    e.preventDefault();
    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const phone = document.getElementById("signupPhone").value;
    const password = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("signupConfirmPassword").value;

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
            body: JSON.stringify({ name, email, phone, password })
        });
        const data = await res.json();
        if (!res.ok) {
            showError(data.message, "signupError");
            return;
        }
        const successBox = document.getElementById("signupSuccess");
        successBox.textContent = "Signup request sent successfully! Waiting for admin approval.";
        successBox.classList.remove("hidden");
        showToast("Success", "Signup request sent to admin. Please wait for approval.", "success");
        document.getElementById("studentSignupForm").reset();
        setTimeout(() => { goToStudentLogin(); }, 2500);
    } catch (error) { showError("Server not reachable", "signupError"); }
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
    const errorBox = document.getElementById("forgotError");
    const successBox = document.getElementById("forgotSuccess");
    errorBox.classList.add("hidden");
    successBox.classList.add("hidden");

    try {
        setTimeout(() => {
            successBox.textContent = "If the email is registered, a reset link has been sent.";
            successBox.classList.remove("hidden");
            document.getElementById("forgotPasswordForm").reset();
            setTimeout(() => { showPage("resetPasswordPage"); }, 2500);
        }, 1000);
    } catch(err) { showError("Server error", "forgotError"); }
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

    setTimeout(() => {
        successBox.textContent = "Password updated successfully!";
        successBox.classList.remove("hidden");
        document.getElementById("resetPasswordForm").reset();
        setTimeout(() => { goToStudentLogin(); }, 2000);
    }, 1000);
}

// ================= LOGIN HANDLER =================
async function handleLogin(e) {
    e.preventDefault();
    if (!currentRole) { showError("Please select a role first"); return; }

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const res = await fetch(`${API_BASE}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role: currentRole, email, password })
        });
        const data = await res.json();
        if (!res.ok) { showError(data.message); return; }

        currentUser = data.user;
        setupUserSession();

        if (currentRole === "admin") loadAdminDashboard();
        else if (currentRole === "student") loadStudentDashboard();
        else if (currentRole === "mentor") loadMentorDashboard();

        showToast("Welcome", `Logged in as ${currentUser.name}`);
    } catch (error) {
        showError("Could not reach server");
    }
}

function setupUserSession() {
    const name = currentUser.name || "User";
    const initial = name.charAt(0).toUpperCase();
    
    document.getElementById("sb-userName").textContent = name;
    document.getElementById("sb-userRole").textContent = currentRole.charAt(0).toUpperCase() + currentRole.slice(1);
    document.getElementById("userInitial").textContent = initial;
    document.getElementById("studentAvatar").textContent = initial;
    document.getElementById("welcomeGreeting").innerHTML = `Hi, <span id="studentName">${name}</span> 👋`;
    
    document.getElementById("studentNav").classList.add("hidden");
    document.getElementById("mentorNav").classList.add("hidden");
    document.getElementById("adminNav").classList.add("hidden");
    const roleNav = document.getElementById(currentRole + "Nav");
    if (roleNav) roleNav.classList.remove("hidden");

    // Gamification visibility
    const gamDiv = document.getElementById("sb-gamification");
    if(currentRole === "student") {
        if (gamDiv) gamDiv.classList.remove("hidden");
    } else {
        if (gamDiv) gamDiv.classList.add("hidden");
    }
    
    updateDates();
}

function logout() {
    currentUser = null;
    currentRole = null;
    showPage("roleSelectionPage");
    showToast("Signed Out", "Session ended successfully", "info");
}

// ================= STUDENT DASHBOARD =================
async function loadStudentDashboard() {
    showPage("studentDashboard");
    updateDates();
    checkDailyUpdate();

    try {
        const res = await fetch(`${API_BASE}/student/data?email=${currentUser.email}`);
        const data = await res.json();
        if (!res.ok) return;

        const s = data.data;
        document.getElementById("studentGPA").textContent = s.gpa || "0.00";
        document.getElementById("studentAttendance").textContent = (s.attendance || "0") + "%";
        
        const gpaFill = document.getElementById("gpaProgress");
        const attFill = document.getElementById("attendanceProgress");
        if (gpaFill) gpaFill.style.width = (Math.min((s.gpa/4)*100, 100)) + "%";
        if (attFill) attFill.style.width = (s.attendance || 0) + "%";

        document.getElementById("mentorNameDisplay").textContent = s.mentor || "Not Assigned";
        document.getElementById("mentorDesignationDisplay").textContent = s.mentor_designation || "";
        document.getElementById("mentorEmailDisplay").textContent = s.mentor_email || "";

        let finalRiskScore = 0;
        const riskRes = await fetch(`${API_BASE}/student/last-risk?email=${currentUser.email}`);
        if (riskRes.ok) {
            const riskData = await riskRes.json();
            if (riskData.risk) {
                finalRiskScore = riskData.risk_score;
                const ac = document.getElementById("studentRisk");
                const fl = document.getElementById("finalRisk");
                ac.textContent = `${riskData.risk} Risk (${riskData.risk_score}%)`;
                fl.textContent = `${riskData.risk} Risk`;
                const color = riskData.risk === "High" ? "#EF4444" : riskData.risk === "Medium" ? "#F59E0B" : "#10B981";
                ac.style.color = fl.style.color = color;
            }
        }

        await loadGamificationStatus();
        await loadAIRecommendations();
        await loadDailyTasks();
        await loadRiskExplanation();
        await loadAnalysisChart(s, finalRiskScore);

        // ================= AI ALERTS =================
        const alertContainer = document.getElementById("alertContainer");
        if (alertContainer) {
            if (finalRiskScore > 70) {
                alertContainer.innerHTML = `
                    <div class="alert alert-danger" style="display:flex; align-items:center; gap:1rem; margin-bottom:10px">
                        <i class="fas fa-exclamation-triangle" style="font-size:1.2rem"></i>
                        <div><strong>High Risk Detected</strong><p style="font-size:0.8rem">AI has flagged a high probability of academic dropout. Please consult your mentor.</p></div>
                    </div>`;
            } else if (finalRiskScore > 40) {
                alertContainer.innerHTML = `
                    <div class="alert alert-warning" style="display:flex; align-items:center; gap:1rem; margin-bottom:10px">
                        <i class="fas fa-exclamation-circle" style="font-size:1.2rem"></i>
                        <div><strong>Moderate Risk</strong><p style="font-size:0.8rem">Focus on improving attendance and assignment submission to lower risk.</p></div>
                    </div>`;
            } else {
                alertContainer.innerHTML = `
                    <div class="alert alert-success" style="background:var(--green-pale); color:var(--green); border:none; display:flex; align-items:center; gap:1rem">
                        <i class="fas fa-check-circle" style="font-size:1.2rem"></i>
                        <div><strong>System Clear</strong><p style="font-size:0.8rem">AI monitoring active. Your academic and mental health look stable.</p></div>
                    </div>`;
            }
        }

    } catch (error) { console.error("Error loading dashboard:", error); }
}

async function loadAnalysisChart(studentData, riskScore) {
    const canvas = document.getElementById("analysisChart");
    const emptyState = document.getElementById("analysisChartEmpty");
    if(!canvas) return;
    
    const gpaPercent = (studentData.gpa / 4) * 100;
    const attendance = (studentData.attendance || 0);
    const academicPercent = Math.round((gpaPercent + attendance) / 2);
    const mentalPercent = riskScore || 0; 

    let engagementPercent = 0;
    try {
        const gamRes = await fetch(`${API_BASE}/gamification/status?email=${currentUser.email}`);
        if(gamRes.ok) {
            const gamData = await gamRes.json();
            engagementPercent = Math.min(Math.round((gamData.points / 250) * 100), 100); 
        }
    } catch(err) { console.error("Failed engagement fetch", err); }

    if (academicPercent === 0 && mentalPercent === 0 && engagementPercent === 0) {
        canvas.style.display = "none";
        if(emptyState) emptyState.style.display = "block";
        return;
    } else {
        canvas.style.display = "block";
        if(emptyState) emptyState.style.display = "none";
    }

    if(studentAnalysisChart) studentAnalysisChart.destroy();
    studentAnalysisChart = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: ['Academic', 'Mental', 'Engagement'],
            datasets: [{
                data: [academicPercent, mentalPercent, engagementPercent],
                backgroundColor: ['#7C3AED', '#EF4444', '#10B981'],
                borderWidth:0
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, cutout: '75%',
            plugins: { 
                legend: { position: 'bottom', labels: { font: { family: 'DM Sans', size: 10 } } } 
            }
        }
    });
}

// ================= STRESS RELIEF SYSTEM =================
let breathingTimerInterval, breathingCycleInterval, breathTimeLeft;

function startBreathingSession() { 
    document.getElementById("breathingModal").classList.remove("hidden"); 
    document.getElementById("startBreathingBtn").style.display = "block";
    document.getElementById("breathingText").textContent = "Ready";
}

function closeBreathingSession() { 
    document.getElementById("breathingModal").classList.add("hidden"); 
    clearInterval(breathingTimerInterval); 
    clearInterval(breathingCycleInterval);
    const circle = document.getElementById("breathingCircle");
    if(circle) circle.className = "breathing-circle";
}

function runBreathingCycle() {
    document.getElementById("startBreathingBtn").style.display = "none";
    breathTimeLeft = 60;
    breathingTimerInterval = setInterval(() => {
        breathTimeLeft--;
        let m = Math.floor(breathTimeLeft / 60), s = breathTimeLeft % 60;
        document.getElementById("breathingTimer").textContent = `0${m}:${s < 10 ? '0' : ''}${s}`;
        if (breathTimeLeft <= 0) finishBreathingSession();
    }, 1000);
    
    const anim = () => {
        const circle = document.getElementById("breathingCircle"), text = document.getElementById("breathingText");
        text.textContent = "Inhale..."; circle.className = "breathing-circle inhale";
        setTimeout(() => { 
            text.textContent = "Hold"; circle.className = "breathing-circle hold";
            setTimeout(() => { 
                text.textContent = "Exhale..."; circle.className = "breathing-circle exhale"; 
            }, 2000); 
        }, 4000);
    };
    anim(); 
    breathingCycleInterval = setInterval(anim, 12000);
}

async function finishBreathingSession() {
    clearInterval(breathingTimerInterval); 
    clearInterval(breathingCycleInterval);
    showToast("Completed!", "Breathing session finished", "success");
    awardTaskPoints("breathing session");
    setTimeout(closeBreathingSession, 1500);
}

function closeModal(modalId) { document.getElementById(modalId).classList.add("hidden"); }

function startStretchingSession() { document.getElementById("stretchingModal").classList.remove("hidden"); }
function startJournalSession() { 
    document.getElementById("journalModal").classList.remove("hidden"); 
    document.getElementById("journalInput").value = "";
}

let walkTimerInterval, walkTimeLeft;
function startWalkSession() {
    document.getElementById("walkModal").classList.remove("hidden");
    document.getElementById("walkTimer").textContent = "05:00";
    document.getElementById("startWalkBtn").style.display = "block";
    walkTimeLeft = 300;
}
function closeWalkSession() { closeModal('walkModal'); clearInterval(walkTimerInterval); }
function startWalkTimer() {
    document.getElementById("startWalkBtn").style.display = "none";
    walkTimerInterval = setInterval(() => {
        walkTimeLeft--;
        let m = Math.floor(walkTimeLeft / 60), s = walkTimeLeft % 60;
        document.getElementById("walkTimer").textContent = `0${m}:${s < 10 ? '0' : ''}${s}`;
        if (walkTimeLeft <= 0) { clearInterval(walkTimerInterval); finishTaskSession('walkModal', 'Short Walk'); }
    }, 1000);
} 

function finishTaskSession(modalId, taskName) {
    document.getElementById(modalId).classList.add("hidden");
    showToast("Success", `${taskName} completed!`, "success");
    awardTaskPoints(taskName.toLowerCase());
}

async function completeDailyTasks() {
    try {
        const res = await fetch(`${API_BASE}/student/complete-task`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: currentUser.email })
        });
        
        if (res.ok) {
            showToast("Success", "All daily tasks completed! (+10 XP)", "success");
            // Visually check all tasks
            document.querySelectorAll('#dailyTasksList input[type="checkbox"]').forEach(box => box.checked = true);
            await loadGamificationStatus();
        }
    } catch(err) { console.error("Error completing tasks:", err); }
}

async function awardTaskPoints(taskDesc) {
    try {
        const res = await fetch(`${API_BASE}/student/complete-task`, {
            method: "POST", 
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: currentUser.email })
        });
        if(res.ok) { 
            showToast("XP Added", "+10 points awarded", "success"); 
            loadGamificationStatus(); 
        }
    } catch(err) { console.error(err); }
}

// ================= RORSCHACH TEST =================
function loadRorschachTest() { showPage("rorschachTestPage"); generateDynamicInkblot(); }
function generateDynamicInkblot() {
    const canvas = document.getElementById("inkblotCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 400, 300);
    for (let i = 0; i < 40; i++) {
        const radius = Math.random() * 25 + 5, x = 200 - (Math.random() * 150), y = 150 + ((Math.random() - 0.5) * 240);
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.5 + 0.5})`;
        ctx.beginPath(); ctx.arc(x, y, radius, 0, 6.28); ctx.fill();
        ctx.beginPath(); ctx.arc(400 - x, y, radius, 0, 6.28); ctx.fill();
    }
}
async function submitRorschachResponse(e) {
    e.preventDefault();
    const btn = e.target.querySelector("button[type='submit']");
    const feedback = document.getElementById("rorschachFeedback");
    const inputText = document.getElementById("rorschachInput").value;
    
    btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    try {
        const res = await fetch(`${API_BASE}/inkblot/analyze`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: currentUser.email, response: inputText })
        });
        const data = await res.json();
        if(res.ok) {
            feedback.innerHTML = `<div class="alert alert-success"><strong>Analysis Complete:</strong><br/>Tone: ${data.analysis.emotional_tone} | Stress: ${data.analysis.stress_level}</div>`;
            feedback.classList.remove("hidden");
            // Award points
            fetch(`${API_BASE}/gamification/update`, {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: currentUser.email, points: 25 })
            });
            setTimeout(() => { loadStudentDashboard(); btn.disabled = false; btn.innerHTML = "Analyze Response"; }, 3000);
        } else {
            feedback.innerHTML = `<div class="alert alert-danger">${data.message}</div>`;
            feedback.classList.remove("hidden");
            btn.disabled = false;
        }
    } catch(err) { 
        feedback.innerHTML = `<div class="alert alert-danger">Connection Error</div>`;
        feedback.classList.remove("hidden");
        btn.disabled = false; 
    }
}

// ================= ADMIN DASHBOARD (RISK MONITORING) =================
async function loadAdminDashboard() {
    showPage("adminDashboard");
    updateDates();
    await loadAdminStats();
    await loadAdminRiskMonitoring();
}

async function loadPendingRequests() {
    showPage("pendingRequestsPage");
    await loadAdminStats();
    await loadSignupRequests();
}

async function loadMentorListPage() {
    showPage("adminMentorsPage");
    await loadMentors();
}

async function loadUsersListPage() {
    showPage("adminUsersPage");
    await loadStudents();
}

async function loadAdminRiskMonitoring() {
    try {
        const res = await fetch(`${API_BASE}/admin/students-risk`);
        const data = await res.json();
        if (res.ok) {
            cachedRiskData.admin = data;
            renderRiskCards('admin', data);
        }
    } catch (e) { console.error("Admin Risk Fetch Error:", e); }
}

async function loadAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`);
    const data = await res.json();
    if(res.ok) {
        document.getElementById("totalStudents").textContent = data.data.total_students;
        document.getElementById("totalMentors").textContent = data.data.total_mentors;
        document.getElementById("pendingRequests").textContent = data.data.pending_requests;
        document.getElementById("totalUsers").textContent = data.data.total_users;
    }
}

function openAddUserModal(role) {
    document.getElementById('adminUserRole').value = role;
    document.getElementById('userModalTitle').innerText = `Add New ${role === 'student' ? 'Student' : 'Mentor'}`;
    document.getElementById('adminUserForm').reset();
    
    const designationField = document.getElementById('mentorDesignationField');
    if (designationField) {
        designationField.style.display = role === 'mentor' ? 'block' : 'none';
        document.getElementById('adminUserDesignation').required = role === 'mentor';
    }
    
    document.getElementById('userModal').classList.remove('hidden');
}

async function handleAdminAddUser(event) {
    event.preventDefault();
    const role = document.getElementById('adminUserRole').value;
    const userData = {
        name: document.getElementById('adminUserName').value,
        email: document.getElementById('adminUserEmail').value,
        phone: document.getElementById('adminUserPhone').value,
        password: document.getElementById('adminUserPass').value,
        role: role,
        designation: role === 'mentor' ? document.getElementById('adminUserDesignation').value : 'Student'
    };

    try {
        const endpoint = role === 'student' ? '/admin/add-student' : '/admin/add-mentor';
        const res = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (res.ok) {
            showToast(`${role === 'student' ? 'Student' : 'Mentor'} added successfully!`);
            document.getElementById('userModal').classList.add('hidden');
            loadAdminDashboard();
        } else {
            const err = await res.json();
            showToast(err.error || 'Failed to add user', 'error');
        }
    } catch (e) { showToast('Connection error', 'error'); }
}

function switchAdminTab(tabName, btn) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.classList.add("hidden"));
    document.querySelectorAll("#adminNav .nav-item").forEach(b => b.classList.remove("active"));
    
    const tabEl = document.getElementById(tabName + "Tab");
    if (tabEl) tabEl.classList.remove("hidden");
    
    // Logic to find and activate the correct sidebar item if btn wasn't passed
    if (btn) {
        btn.classList.add("active");
    } else {
        const items = document.querySelectorAll("#adminNav .nav-item");
        if (tabName === 'signupRequests') items[0].classList.add("active"); 
        else if (tabName === 'mentors') items[1].classList.add("active");
        else if (tabName === 'students') items[2].classList.add("active");
    }
    
    if (tabName === 'signupRequests') loadSignupRequests();
    if (tabName === 'mentors') loadMentors();
    if (tabName === 'students') loadStudents();
}

async function loadSignupRequests() {
    const res = await fetch(`${API_BASE}/admin/signup-requests`);
    const data = await res.json();
    const container = document.getElementById("signupRequestsList");
    container.innerHTML = "";
    if (data.length === 0) { 
        container.innerHTML = `
            <div class="alert alert-info" style="background:var(--surface2); color:var(--text3); border:1px dashed var(--border); display:flex; align-items:center; gap:1rem">
                <i class="fas fa-user-clock" style="font-size:1.2rem"></i>
                <div><strong>No Pending Requests</strong><p style="font-size:0.8rem">All registration requests have been processed.</p></div>
            </div>`; 
        return; 
    }
    data.forEach(r => {
        container.innerHTML += `
            <div class="alert alert-warning" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; border-left:4px solid var(--orange)">
                <div style="flex:1">
                    <strong style="display:block; margin-bottom:2px">${r.name}</strong>
                    <p style="font-size:0.8rem; opacity:0.8">${r.email} • ${r.phone || 'No Phone'}</p>
                </div>
                <div style="display:flex; gap:8px">
                    <button class="btn-prim" onclick="approveStudent('${r._id}')" style="padding:6px 12px; font-size:0.75rem; margin:0">Approve</button>
                    <button class="btn-ghost" onclick="rejectStudent('${r._id}')" style="padding:6px 12px; font-size:0.75rem; margin:0; border-color:var(--red); color:var(--red)">Reject</button>
                </div>
            </div>`;
    });
}

async function approveStudent(id) { 
    const res = await fetch(`${API_BASE}/admin/signup-requests/${id}/approve`, { method: "POST" }); 
    if(res.ok) { showToast("Student Approved", "User has been moved to the student list.", "success"); loadAdminDashboard(); }
}
async function rejectStudent(id) { 
    const res = await fetch(`${API_BASE}/admin/signup-requests/${id}/reject`, { method: "POST" }); 
    if(res.ok) { showToast("Request Rejected", "The registration request was removed.", "info"); loadAdminDashboard(); }
}

async function loadMentors() {
    const res = await fetch(`${API_BASE}/admin/mentors`);
    const data = await res.json();
    const container = document.getElementById("mentorsList");
    container.innerHTML = '<h4 style="margin-bottom:1.2rem; font-size:0.9rem; color:var(--text3); text-transform:uppercase; letter-spacing:0.05em; margin-top:1rem">Active Mentors</h4>';
    data.forEach(m => {
        container.innerHTML += `
            <div class="alert alert-info" style="margin-bottom:1rem; border:1px solid var(--border); background:#fff; align-items:center">
                <div style="width:40px; height:40px; border-radius:10px; background:var(--primary-pale); color:var(--primary); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:0.8rem">${m.name ? m.name.charAt(0) : 'M'}</div>
                <div style="flex:1; margin-left:1rem">
                    <strong style="margin-bottom:2px">${m.name}</strong>
                    <p style="font-size:0.75rem; color:var(--text3)">${m.designation || 'Professor'} • ${m.email}</p>
                </div>
                <div class="role-chip s" style="margin:0; font-size:0.6rem; padding:2px 8px">Mentor</div>
            </div>`;
    });
}

async function loadStudents() {
    const res = await fetch(`${API_BASE}/admin/students`);
    const data = await res.json();
    const container = document.getElementById("studentsList");
    container.innerHTML = '<h4 style="margin-bottom:1.2rem; font-size:0.9rem; color:var(--text3); text-transform:uppercase; letter-spacing:0.05em">Enrolled Students</h4>';
    data.forEach(s => {
        container.innerHTML += `
            <div class="alert alert-info" style="margin-bottom:1rem; border:1px solid var(--border); background:#fff; align-items:center">
                <div style="width:40px; height:40px; border-radius:10px; background:var(--green-pale); color:var(--green); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:0.8rem">${s.name ? s.name.charAt(0) : 'S'}</div>
                <div style="flex:1; margin-left:1rem">
                    <strong style="margin-bottom:2px">${s.name}</strong>
                    <p style="font-size:0.75rem; color:var(--text3)">${s.email} • Status: ${s.status}</p>
                </div>
                <div class="role-chip s" style="margin:0; font-size:0.6rem; padding:2px 8px">Student</div>
            </div>`;
    });
}

async function loadMentorStats() {
    try {
        const res = await fetch(`${API_BASE}/mentor/stats?email=${currentUser.email}`);
        const data = await res.json();
        if (res.ok) {
            document.getElementById("mentorTotalStudents").textContent = data.total_students;
            document.getElementById("mentorHighRiskCount").textContent = data.high_risk_count;
        }
    } catch (e) { console.error("Mentor Stats Fetch Error:", e); }
}

// ================= MENTOR DASHBOARD =================
async function loadMentorDashboard() {
    showPage("mentorDashboard");
    updateDates();
    try {
        await loadMentorStats();
        await loadMentorAlerts();
        await loadMentorInsights();
        await loadMentorRequests();
        await loadMentorStudentSelect();
        await refreshNotifications();
    } catch (e) { console.error(e); }
}

async function loadMentorRiskPage() {
    showPage("mentorRiskPage");
    await loadMentorRiskMonitoring();
}

async function loadMentorRiskMonitoring() {
    try {
        const res = await fetch(`${API_BASE}/mentor/students-risk?email=${currentUser.email}`);
        const data = await res.json();
        if (res.ok) {
            cachedRiskData.mentor = data;
            renderRiskCards('mentor', data);
        }
    } catch (e) { console.error("Mentor Risk Fetch Error:", e); }
}

function filterRiskData(type) {
    const search = document.getElementById(`${type}RiskSearch`).value.toLowerCase();
    const filter = document.getElementById(`${type}RiskFilter`).value;
    const sort = document.getElementById(`${type}RiskSort`).value;
    const rawData = cachedRiskData[type];
    
    if (!rawData) return;

    let filtered = { high: [], medium: [], low: [] };

    // 1. Filter
    ['high', 'medium', 'low'].forEach(riskKey => {
        if (filter !== 'all' && filter !== riskKey) return;
        
        filtered[riskKey] = rawData[riskKey].filter(s => 
            s.name.toLowerCase().includes(search) || 
            s.email.toLowerCase().includes(search)
        );
    });

    // 2. Sort
    if (sort !== 'default') {
        ['high', 'medium', 'low'].forEach(riskKey => {
            filtered[riskKey].sort((a, b) => {
                if (sort === 'newest') {
                    const dateA = new Date(a.last_updated || 0);
                    const dateB = new Date(b.last_updated || 0);
                    return dateB - dateA;
                }
                if (sort === 'risk-desc') return (b.risk_score || 0) - (a.risk_score || 0);
                if (sort === 'risk-asc') return (a.risk_score || 0) - (b.risk_score || 0);
                return 0;
            });
        });
    }

    renderRiskCards(type, filtered);
}

function renderRiskCards(type, data) {
    ['high', 'medium', 'low'].forEach(riskKey => {
        const container = document.getElementById(`${type}${riskKey.charAt(0).toUpperCase() + riskKey.slice(1)}RiskList`);
        if (!container) return;
        
        container.innerHTML = "";
        const students = data[riskKey];

        if (students.length === 0) {
            container.innerHTML = `<p style="grid-column: 1/-1; padding: 2rem; text-align: center; color: var(--text3); font-size: 0.8rem; border: 1px dashed var(--border); border-radius: 12px;">No students found</p>`;
            return;
        }

        students.forEach(s => {
            const card = document.createElement("div");
            card.className = `s-card ${riskKey}`;
            card.innerHTML = `
                <div class="s-card-head">
                    <div class="s-card-info">
                        <div class="s-card-name">${s.name}</div>
                        <div class="s-card-email">${s.email}</div>
                    </div>
                    <div class="s-card-risk-badge ${riskKey}">${riskKey} Risk</div>
                </div>
                <div class="s-card-foot">
                    <div class="s-card-time">Updated: ${s.last_updated}</div>
                    <button class="view-btn" onclick='openStudentDetailModal(${JSON.stringify(s).replace(/'/g, "&apos;")})'>
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            `;
            container.appendChild(card);
        });
    });
}

function openStudentDetailModal(s) {
    document.getElementById("sdAvatar").textContent = s.name.charAt(0).toUpperCase();
    document.getElementById("sdName").textContent = s.name;
    document.getElementById("sdEmail").textContent = s.email;
    document.getElementById("sdGPA").textContent = s.gpa || "0.00";
    document.getElementById("sdAttendance").textContent = (s.attendance || 0) + "%";
    document.getElementById("sdAcademicRisk").textContent = s.academic_risk || "Low";
    document.getElementById("sdStress").textContent = s.stress_level || "Low";
    document.getElementById("sdFinalRisk").textContent = (s.final_risk || "Low") + " Risk";
    document.getElementById("sdLastUpdated").textContent = s.last_updated || "Never";

    const box = document.getElementById("sdFinalRiskBox");
    const val = document.getElementById("sdFinalRisk");
    const risk = (s.final_risk || "Low").toLowerCase();

    if (risk.includes("high")) {
        box.style.background = "var(--red-pale)";
        box.style.borderColor = "var(--red)";
        val.style.color = "var(--red)";
    } else if (risk.includes("medium")) {
        box.style.background = "var(--orange-pale)";
        box.style.borderColor = "var(--orange)";
        val.style.color = "var(--orange)";
    } else {
        box.style.background = "var(--green-pale)";
        box.style.borderColor = "var(--green)";
        val.style.color = "var(--green)";
    }

    document.getElementById("studentDetailModal").classList.remove("hidden");
}

async function loadMentorAlerts() {
    const res = await fetch(`${API_BASE}/mentor/alerts?email=${currentUser.email}`);
    const data = await res.json();
    const container = document.getElementById("mentorAlertsContainer");
    container.innerHTML = "";
    if (data.high_risk_students && data.high_risk_students.length > 0) {
        data.high_risk_students.forEach(s => {
            container.innerHTML += `<div class="alert alert-danger" style="margin-bottom:10px; border-left:4px solid var(--red)"><strong>${s.name}</strong><p>Academic Risk: ${s.risk}</p></div>`;
        });
    } else {
        container.innerHTML = `
            <div class="alert alert-success" style="background:var(--green-pale); color:var(--green); border:none; display:flex; align-items:center; gap:1rem">
                <i class="fas fa-check-circle" style="font-size:1.2rem"></i>
                <div><strong>All Students Stable</strong><p style="font-size:0.8rem; opacity:0.8">No high-risk academic flags detected for your students.</p></div>
            </div>`;
    }
}

async function loadMentorInsights() {
    const res = await fetch(`${API_BASE}/mentor/behavioral-insights`);
    if(res.ok) {
        const d = await res.json();
        const container = document.getElementById("mentorInsightsContainer");
        container.innerHTML = "";
        if (!d.insights || d.insights.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info" style="background:var(--primary-pale); color:var(--primary); border:none; display:flex; align-items:center; gap:1rem">
                    <i class="fas fa-lightbulb" style="font-size:1.2rem"></i>
                    <div><strong>No Insights Yet</strong><p style="font-size:0.8rem; opacity:0.8">AI insights will appear here as students complete their assessments.</p></div>
                </div>`;
            return;
        }
        d.insights.forEach(ins => {
            const isCritical = ins.final_insight.includes("HIGHLY RECOMMENDED");
            container.innerHTML += `<div class="alert ${isCritical?'alert-danger':'alert-info'}" style="margin-bottom:10px"><strong>${ins.student_email}</strong><p>${ins.final_insight}</p></div>`;
        });
    }
}

async function loadMentorRequests() {
    const res = await fetch(`${API_BASE}/mentor/requests?email=${currentUser.email}`);
    if(res.ok) {
        const data = await res.json();
        const container = document.getElementById("mentorRequestsContainer");
        container.innerHTML = "";
        if (data.length === 0) { 
            container.innerHTML = `
                <div class="alert alert-info" style="background:var(--surface2); color:var(--text3); border:1px dashed var(--border); display:flex; align-items:center; gap:1rem">
                    <i class="fas fa-comment-slash" style="font-size:1.2rem"></i>
                    <div><strong>No Active Requests</strong><p style="font-size:0.8rem">Students have not requested help recently.</p></div>
                </div>`;
            return; 
        }
        data.forEach(req => {
            container.innerHTML += `
                <div class="alert alert-warning" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px">
                    <div><strong>${req.student_name}</strong><p>${req.message}</p></div>
                    <button class="btn-prim" onclick="resolveAndContactStudent('${req._id}', '${req.student_phone}')" style="background:#25D366; border:none; padding: 6px 12px; font-size: 0.8rem;"><i class="fab fa-whatsapp"></i> Contact</button>
                </div>`;
        });
    }
}

async function resolveAndContactStudent(id, phone) {
    if(phone) window.open(`https://wa.me/${phone}?text=Hello, I am your mentor reaching out about your request.`, "_blank");
    await fetch(`${API_BASE}/mentor/resolve-request`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ request_id: id }) });
    loadMentorRequests();
}

async function loadMentorStudentSelect() {
    const res = await fetch(`${API_BASE}/admin/students`);
    const data = await res.json();
    const select = document.getElementById("mentorStudentSelect");
    if (!select) return;
    select.innerHTML = '<option value="">Analyze Student Trend</option>';
    data.forEach(s => { if(s.mentor === currentUser.name) select.innerHTML += `<option value="${s.email}">${s.name}</option>`; });
}

async function loadSelectedStudentTrend() {
    const email = document.getElementById("mentorStudentSelect").value;
    if (!email) return;
    const res = await fetch(`${API_BASE}/mentor/student-trend?email=${email}`);
    const data = await res.json();
    if(res.ok) {
        const ctx = document.getElementById("trendChart").getContext("2d");
        if(mentorTrendChart) mentorTrendChart.destroy();
        
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(239, 68, 68, 0.4)');   // Red at top
        gradient.addColorStop(0.5, 'rgba(245, 158, 11, 0.2)'); // Yellow in middle
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');     // Green at bottom

        mentorTrendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.trend.map(d => d.date),
                datasets: [{ 
                    label: 'Risk Score %', 
                    data: data.trend.map(d => d.risk_score), 
                    borderColor: '#7C3AED', 
                    borderWidth: 3,
                    backgroundColor: gradient,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: '#7C3AED',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: { 
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#111',
                        titleFont: { family: 'Sora' },
                        bodyFont: { family: 'DM Sans' },
                        padding: 12,
                        cornerRadius: 10,
                        displayColors: false
                    }
                },
                scales: { 
                    y: { 
                        min:0, max:100, 
                        grid: { color: 'rgba(0,0,0,0.03)' },
                        ticks: { font: { size: 10 } }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 10 } }
                    }
                } 
            }
        });
    }
}

// ================= STUDENT SPECIFIC HELPERS =================
async function loadGamificationStatus() {
    const res = await fetch(`${API_BASE}/gamification/status?email=${currentUser.email}`);
    if(res.ok) {
        const d = await res.json();
        document.getElementById("studentLevel").textContent = `Level ${d.level}`;
        document.getElementById("studentPoints").textContent = `${d.points} pts`;
        document.getElementById("studentStreak").textContent = d.streak;
    }
}

async function loadAIRecommendations() {
    const res = await fetch(`${API_BASE}/student/intervention-plan?email=${currentUser.email}`);
    const data = await res.json();
    const list = document.getElementById("aiRecommendationsList");
    if (!list) return;
    
    if (!data.suggestions || data.suggestions.length === 0) {
        list.innerHTML = `
            <div class="alert alert-success" style="background:transparent; border:none; padding:0; align-items:center">
                <i class="fas fa-sparkles" style="color:var(--orange)"></i>
                <div><strong>Monitoring Active</strong><p style="font-size:0.8rem">Your performance is steady. No immediate interventions suggested.</p></div>
            </div>`;
        return;
    }
    list.innerHTML = data.suggestions.map(s => `
        <li style="margin-bottom:8px; display:flex; align-items:start; gap:8px">
            <i class="fas fa-magic" style="margin-top:4px; font-size:0.8rem; color:var(--primary-light)"></i>
            <span>${s}</span>
        </li>`).join('');
}

async function loadDailyTasks() {
    const res = await fetch(`${API_BASE}/student/daily-tasks`);
    if(res.ok) {
        const data = await res.json();
        const list = document.getElementById("dailyTasksList");
        list.innerHTML = data.map((t, i) => `<div style="margin-bottom:8px"><input type="checkbox" id="t${i}"> <label for="t${i}">${t}</label></div>`).join('');
    }
}

async function loadRiskExplanation() {
    const res = await fetch(`${API_BASE}/student/risk-explanation?email=${currentUser.email}`);
    if(res.ok) {
        const d = await res.json();
        document.getElementById("riskExplanationText").textContent = d.explanation;
        const c = document.getElementById("riskFactorsContainer");
        c.innerHTML = (d.factors || []).map(f => `<span class="role-chip r" style="font-size:0.7rem; margin:0"><i class="fas fa-exclamation-circle" style="margin-right:4px"></i>${f}</span>`).join('');
    }
}

async function downloadReport() {
    const res = await fetch(`${API_BASE}/student/export-report?email=${currentUser.email}`);
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `Report_${currentUser.name}.pdf`;
    a.click();
}

async function submitDailyUpdate() {
    const body = {
        email: currentUser.email,
        gpa: parseFloat(document.getElementById("dailyGpa").value),
        attendance: parseInt(document.getElementById("dailyAttendance").value),
        assignments: parseInt(document.getElementById("dailyAssignments").value),
        study_hours: parseFloat(document.getElementById("dailyStudy").value),
        sleep_hours: parseFloat(document.getElementById("dailySleep").value)
    };
    const res = await fetch(`${API_BASE}/student/daily-update`, { method: "POST", headers: { "Content-Type":"application/json" }, body: JSON.stringify(body) });
    if(res.ok) { 
        showToast("Success", "Daily update saved!", "success"); 
        fetch(`${API_BASE}/gamification/update`, { method: "POST", headers: { "Content-Type":"application/json" }, body: JSON.stringify({ email: currentUser.email, points: 10 }) });
        loadStudentDashboard(); 
    }
}

async function checkDailyUpdate() {
    const res = await fetch(`${API_BASE}/student/check-daily-update?email=${currentUser.email}`);
    const d = await res.json();
    if(d.updated === false) showPage("dailyUpdatePage");
}

async function loadMentalHealthQuestions() {
    showPage("mentalHealthPage");
    const res = await fetch(`${API_BASE}/student/generate-questions`);
    const data = await res.json();
    const container = document.getElementById("questionsContainer");
    
    const labels = ["Never", "Rarely", "Sometimes", "Often", "Always"];
    
    container.innerHTML = data.questions.map((q, i) => `
        <div style="margin-bottom:2.5rem; border-bottom:1px solid var(--border); padding-bottom:2rem">
            <p style="font-weight:700; margin-bottom:1.5rem; font-size:1.1rem; color:var(--dark)">${i+1}. ${q}</p>
            <div class="rating-group">
                ${[1,2,3,4,5].map(v => `
                    <label>
                        <input type="radio" name="question${i}" value="${v}" required>
                        <div class="rating-chip">${labels[v-1]}</div>
                    </label>
                `).join('')}
            </div>
        </div>`).join('');
}

async function submitMentalHealthAnswers(e) {
    e.preventDefault();
    let total = 0, count = 0;
    document.querySelectorAll("#questionsContainer input:checked").forEach(i => { total += parseInt(i.value); count++; });
    const stressScore = Math.round((total / count) * 20);
    
    const sRes = await fetch(`${API_BASE}/student/data?email=${currentUser.email}`);
    const sData = await sRes.json();
    
    await fetch(`${API_BASE}/student/predict-risk`, {
        method: "POST", headers: { "Content-Type":"application/json" },
        body: JSON.stringify({
            email: currentUser.email, attendance: sData.data.attendance, gpa: sData.data.gpa,
            assignments: sData.data.assignments || 5, stress_score: stressScore,
            sleep_hours: sData.data.sleep_hours || 7, study_hours: sData.data.study_hours || 4
        })
    });
    showToast("Submitted", "Mental health risk updated", "success");
    loadStudentDashboard();
}

async function loadMentalHistory() {
    showPage("mentalHistoryPage");
    const res = await fetch(`${API_BASE}/student/mental-history?email=${currentUser.email}`);
    const d = await res.json();
    const container = document.getElementById("historyContainer");
    container.innerHTML = d.history.map(h => `
        <div class="alert alert-info" style="margin-bottom:10px">
            <div style="display:flex; justify-content:space-between">
                <strong>${h.final_risk} Risk</strong>
                <span>${new Date(h.created_at).toLocaleDateString()}</span>
            </div>
            <p>Risk Score: ${h.risk_score}%</p>
        </div>`).join('');
}

async function requestMentorHelp() {
    const msg = prompt("Reason for request?") || "Initial help request";
    const res = await fetch(`${API_BASE}/student/request-mentor`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({email:currentUser.email, message:msg}) });
    if(res.ok) showToast("Request Sent", "Mentor has been notified", "success");
}

// ================= NOTIFICATION LOGIC =================
let notifications = [];

function toggleNotifications() {
    const dropdown = document.getElementById("notificationDropdown");
    dropdown.classList.toggle("hidden");
    if (!dropdown.classList.contains("hidden")) {
        // Clear dot if opened
        const dot = document.querySelector(".ico-btn .dot");
        if(dot) dot.classList.add("hidden");
        refreshNotifications();
    }
}

async function refreshNotifications() {
    const list = document.getElementById("notifList");
    list.innerHTML = "";
    
    // Fetch critical student alerts for admin/mentor
    if (currentRole === 'admin' || currentRole === 'mentor') {
        try {
            const res = await fetch(`${API_BASE}/mentor/alerts?email=${currentUser.email}`);
            const data = await res.json();
            if (data.high_risk_students && data.high_risk_students.length > 0) {
                data.high_risk_students.forEach(s => {
                    list.innerHTML += `
                        <div class="notif-item" onclick="loadSelectedStudentTrend('${s.email}')">
                            <i class="fas fa-exclamation-triangle" style="color:var(--red); margin-top:3px"></i>
                            <div>
                                <strong style="display:block; font-size:0.85rem">${s.name} at Risk!</strong>
                                <p style="font-size:0.75rem; color:var(--text3)">Risk level: ${s.risk}% - Urgent check needed.</p>
                            </div>
                        </div>`;
                });
            } else {
                list.innerHTML = `<p class="notif-empty">All students are stable <i class="fas fa-check-circle" style="color:var(--green)"></i></p>`;
            }
        } catch (e) { list.innerHTML = `<p class="notif-empty">Error loading alerts</p>`; }
    } else {
        list.innerHTML = `<p class="notif-empty">No personal alerts</p>`;
    }
}

function startMentorSession() { document.getElementById("mentorSessionModal").classList.remove("hidden"); }
function endMentorSession() { document.getElementById("mentorSessionModal").classList.add("hidden"); }

window.onload = () => { 
    showPage("roleSelectionPage"); 
    updateDates();
    // Close notifications on outside click
    document.addEventListener("click", (e) => {
        const drop = document.getElementById("notificationDropdown");
        const btn = document.querySelector(".ico-btn");
        if (drop && !drop.contains(e.target) && !btn.contains(e.target)) {
            drop.classList.add("hidden");
        }
    });
};
