/* =========================================================
   APP.JS — Complete Premium Dashboard Logic
   All 3 dashboards · Animations · Charts · Toasts
   NOW WIRED TO LIVE API via DataService.js
   ========================================================= */

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Lucide Icons
  if (window.lucide) lucide.createIcons();

  // Detect page & init
  const page = detectPage();
  if (page === 'student') await initStudentDashboard();
  if (page === 'faculty') await initFacultyDashboard();
  if (page === 'admin') await initAdminDashboard();

  // Common
  initSidebarToggle();
  initToastSystem();
  initToggleSwitches();
  loadNavbarUnreadBadge();
});

/**
 * Loads the unread notification count and updates the navbar bell badge.
 */
async function loadNavbarUnreadBadge() {
  try {
    const result = await window.notificationsApi?.getUnreadCount();
    const count = result?.unread ?? 0;
    const dot = document.querySelector('.notification-dot');
    if (dot) {
      dot.style.display = count > 0 ? '' : 'none';
      if (count > 0) dot.setAttribute('data-count', count);
    }
    // Also update sidebar badge if present
    const sidebarBadge = document.getElementById('sidebarUnreadBadge');
    if (sidebarBadge) sidebarBadge.textContent = count > 0 ? count : '';
  } catch (e) {
    // Silently fail — badge stays as-is from HTML default
  }
}

function detectPage() {
  const p = window.location.pathname.toLowerCase();
  // Bypass auth pages so they don't crash expecting DataService
  if (p.includes('login') || p.includes('index') || p === '/' || p === '') return 'auth';
  
  if (p.includes('faculty')) return 'faculty';
  if (p.includes('admin')) return 'admin';
  return 'student';
}

// =========================================================
// COMMON: Sidebar Toggle
// =========================================================
function initSidebarToggle() {
  const btn = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  if (btn && sidebar) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('open');
    });

    // Close when clicking outside of the sidebar on mobile
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 1024 && sidebar.classList.contains('open')) {
        if (!sidebar.contains(e.target) && !btn.contains(e.target)) {
          sidebar.classList.remove('open');
        }
      }
    });

    // Close when clicking a sidebar link on mobile
    sidebar.querySelectorAll('.sidebar-link').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 1024) {
          sidebar.classList.remove('open');
        }
      });
    });
  }
}

// =========================================================
// COMMON: Toast Notification System
// =========================================================
function initToastSystem() {
  window.showToast = function (message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = { success: 'check-circle', error: 'x-circle', warning: 'alert-triangle', info: 'info', danger: 'x-circle' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i data-lucide="${icons[type] || icons.info}" style="width:18px;height:18px;flex-shrink:0;color:var(--${type === 'error' || type === 'danger' ? 'danger' : type})"></i>
      <span style="flex:1;color:var(--text-primary)">${message}</span>
      <button class="btn-icon" onclick="this.parentElement.classList.add('removing');setTimeout(()=>this.parentElement.remove(),350)" style="margin-left:8px">
        <i data-lucide="x" style="width:14px;height:14px"></i>
      </button>
    `;
    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    // Auto-remove
    setTimeout(() => {
      if (toast.parentElement) {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 350);
      }
    }, 4000);
  };
}

// =========================================================
// COMMON: Toggle Switches
// =========================================================
function initToggleSwitches() {
  document.querySelectorAll('.toggle-switch').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
    });
  });
}

// =========================================================
// COMMON: Animated Counter
// =========================================================
function animateValue(el, start, end, suffix = '', duration = 800) {
  let current = start;
  const range = end - start;
  const startTime = performance.now();

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out
    const eased = 1 - Math.pow(1 - progress, 3);
    current = start + range * eased;

    if (Number.isInteger(end)) {
      el.textContent = Math.round(current) + suffix;
    } else {
      el.textContent = current.toFixed(1) + suffix;
    }

    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// =========================================================
// UTILITIES
// =========================================================
function escHtml(str) {
  if (str === null || str === undefined) return '';
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(str).replace(/[&<>"']/g, m => map[m]);
}

// =========================================================
// STUDENT DASHBOARD — Now async, API-powered
// =========================================================
let _studentData = null;

async function initStudentDashboard() {
  // Show loading state
  const statsRow = document.getElementById('statsRow');
  if (statsRow) statsRow.innerHTML = '<div class="loading-shimmer" style="height:80px;border-radius:16px;grid-column:1/-1"></div>';

  setGreeting();

  // Load data from API (with mock fallback)
  _studentData = await DataService.loadStudentDashboard();

  const src = _studentData.source;
  if (src === 'api') {
    console.info('[APP] Student dashboard loaded from LIVE API ✓');
  } else {
    console.info('[APP] Student dashboard loaded from MOCK DATA (offline mode)');
  }

  renderStudentStats(_studentData.stats || MOCK_DATA.stats);
  renderAttendanceCards(_studentData.subjects || MOCK_DATA.subjects);
  renderProgressRing(_studentData.subjects || MOCK_DATA.subjects);
  renderTimetable(_studentData.timetable || MOCK_DATA.timetable);
  renderAnnouncements(_studentData.announcements || MOCK_DATA.announcements);
  renderTeachersOnLeave(_studentData.teachersOnLeave || MOCK_DATA.teachersOnLeave);
  initAttendanceChart(_studentData.attendanceTrend || MOCK_DATA.attendanceTrend);
  renderRecentGrades(_studentData.recentGrades || MOCK_DATA.recentGrades || []);
  populateSidebarUser();
}

function setGreeting() {
  const el = document.getElementById('greetingText');
  if (el) {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const name = sessionStorage.getItem('userName') || 'Student';
    el.textContent = `${greeting}, ${name} 👋`;
  }
}

function populateSidebarUser() {
  const nameEl = document.getElementById('sidebarUserName');
  const roleEl = document.getElementById('sidebarUserRole');
  const avatarEl = document.getElementById('sidebarAvatar');
  if (nameEl) nameEl.textContent = sessionStorage.getItem('userName') || 'Student';
  if (roleEl) roleEl.textContent = sessionStorage.getItem('userRole') || 'Student';
  if (avatarEl) {
    const name = sessionStorage.getItem('userName') || 'ST';
    avatarEl.textContent = name.substring(0, 2).toUpperCase();
  }
}

// --- Stats ---
function renderStudentStats(stats) {
  const container = document.getElementById('statsRow');
  if (!container) return;

  container.innerHTML = stats.map((s, i) => `
    <div class="stat-card glass-card anim-up d${i + 1}" style="display:flex; flex-direction:column; justify-content:center; padding:16px 20px;">
      <div class="flex-between mb-8">
        <div class="stat-card-label" style="margin:0">${escHtml(s.label)}</div>
        <div class="stat-card-icon ${s.iconClass}"><i data-lucide="${s.icon}"></i></div>
      </div>
      <div class="stat-card-value" id="statVal${i}" style="font-size:1.75rem; font-weight:700;">${escHtml(s.value)}</div>
      <span class="badge ${s.trendDir === 'up' ? 'badge-success' : 'badge-danger'} mt-8" style="align-self: flex-start;">
        <i data-lucide="${s.trendDir === 'up' ? 'trending-up' : 'trending-down'}" style="width:12px;height:12px"></i>
        ${escHtml(s.trend)}
      </span>
    </div>`).join('');

  if (window.lucide) lucide.createIcons();

  // Animate values
  stats.forEach((s, i) => {
    const el = document.getElementById('statVal' + i);
    const num = parseFloat(s.value);
    if (!isNaN(num) && el) {
      const suffix = s.value.includes('%') ? '%' : (s.value.includes('days') ? ' days' : '');
      el.textContent = '0';
      setTimeout(() => animateValue(el, 0, num, suffix, 1200), 200 + i * 100);
    }
  });
}

// --- Subject Cards ---
function renderAttendanceCards(subjects) {
  const container = document.getElementById('subjectCards');
  if (!container) return;

  if (!subjects || subjects.length === 0) {
    container.innerHTML = '<div class="empty-state" style="grid-column:1/-1">No subjects found.</div>';
    return;
  }

  container.innerHTML = subjects.map((sub, i) => {
    let colorVar, badgeClass, riskText;
    if (sub.percentage >= 75) { colorVar = '--success'; badgeClass = 'badge-success'; riskText = 'Safe'; }
    else if (sub.percentage >= 65) { colorVar = '--warning'; badgeClass = 'badge-warning'; riskText = 'Low'; }
    else { colorVar = '--danger'; badgeClass = 'badge-danger'; riskText = 'At Risk'; }

    return `<div class="glass-card anim-up d${i + 2}" style="padding:16px;display:flex;flex-direction:column;gap:8px;">
      <div class="flex-between">
        <div style="font-weight:600;font-size:0.875rem;" class="truncate">${escHtml(sub.name)}</div>
        <span class="badge ${badgeClass}">${riskText}</span>
      </div>
      <div class="flex-between" style="font-size:0.75rem;color:var(--text-secondary);margin-top:4px;">
        <span>${sub.attended}/${sub.total} Classes</span>
        <span style="font-weight:600;color:var(--text-primary)">${sub.percentage}%</span>
      </div>
      <div style="width:100%;height:6px;background:var(--bg-input);border-radius:4px;overflow:hidden;">
        <div style="width:${sub.percentage}%;height:100%;background:var(${colorVar});border-radius:4px;transition:width 1s var(--ease-apple);"></div>
      </div>
    </div>`;
  }).join('');
}

// --- Progress Ring ---
function renderProgressRing(subjects) {
  const circle = document.getElementById('progressCircle');
  const text = document.getElementById('progressText');
  const presentEl = document.getElementById('presentCount');
  const absentEl = document.getElementById('absentCount');
  if (!circle) return;

  const total = subjects.reduce((a, s) => a + s.total, 0);
  const attended = subjects.reduce((a, s) => a + s.attended, 0);
  const pct = Math.round((attended / total) * 100);
  const r = parseFloat(circle.getAttribute('r'));
  const circ = 2 * Math.PI * r;

  circle.style.strokeDasharray = circ;
  circle.style.strokeDashoffset = circ;

  setTimeout(() => {
    circle.style.strokeDashoffset = circ - (pct / 100) * circ;
    animateValue(text, 0, pct, '%', 1800);
    if (presentEl) animateValue(presentEl, 0, attended, '', 1200);
    if (absentEl) animateValue(absentEl, 0, total - attended, '', 1200);
  }, 600);
}

// --- Timetable ---
function renderTimetable(timetable) {
  const container = document.getElementById('todaySchedule');
  if (!container) return;

  if (!timetable || timetable.length === 0) {
    container.innerHTML = '<div class="empty-state">No classes scheduled for today.</div>';
    return;
  }

  container.innerHTML = timetable.map((item, i) => {
    const statusBadge = item.status === 'ongoing' ? `<span class="badge badge-accent" style="animation:livePulse 2s infinite">● Live</span>` :
      item.status === 'completed' ? `<span class="badge badge-success">Done</span>` :
        item.status === 'break' ? `<span class="badge badge-warning">Break</span>` : '';
    
    // For free periods/breaks
    if (item.status === 'break') {
      return `
      <div class="flex items-center gap-16 py-12 anim-up d${(i % 7) + 1}" style="border-bottom: 1px solid var(--border); padding: 12px 0;">
        <span style="font-size:0.8125rem; font-weight:600; width:80px; color:var(--text-secondary)">${escHtml(item.time)}</span>
        <span style="width:12px; height:12px; border-radius:50%; background:var(--warning); flex-shrink:0;"></span>
        <div style="flex:1; color:var(--text-secondary); font-style:italic;">${escHtml(item.subject)}</div>
      </div>`;
    }

    return `
      <div class="flex items-center gap-16 py-12 anim-up d${(i % 7) + 1}" style="border-bottom: 1px solid var(--border); padding: 12px 0;">
        <span style="font-size:0.8125rem; font-weight:600; width:80px;">${escHtml(item.time)}</span>
        <span style="width:12px; height:12px; border-radius:50%; background:${item.color}; flex-shrink:0;"></span>
        <div style="flex:1;">
          <div style="font-weight:600; font-size:0.875rem;">${escHtml(item.subject)}</div>
          <div style="font-size:0.75rem; color:var(--text-secondary); margin-top:4px;">
            <i data-lucide="user" style="width:12px; height:12px; display:inline-block; vertical-align:-2px; margin-right:4px;"></i>${escHtml(item.teacher || 'TBA')}
            <span style="margin: 0 8px;">•</span>
            <i data-lucide="map-pin" style="width:12px; height:12px; display:inline-block; vertical-align:-2px; margin-right:4px;"></i>${escHtml(item.room || 'TBA')}
          </div>
        </div>
        <div>${statusBadge}</div>
      </div>`;
  }).join('');
}

// --- Announcements ---
function renderAnnouncements(announcements) {
  const container = document.getElementById('announcementList');
  if (!container) return;

  if (!announcements || announcements.length === 0) {
    container.innerHTML = '<div class="empty-state">No new announcements.</div>';
    return;
  }

  container.innerHTML = announcements.map((a, i) => `
    <div class="anim-right d${i + 1}" style="padding: 16px; background: var(--bg-surface); border-radius: var(--radius-md); margin-bottom: 12px; border: 1px solid var(--border);">
      <div class="flex-between mb-8">
        <span class="badge badge-accent">${escHtml(a.tag || 'Notice')}</span>
        <span style="font-size:0.6875rem; color:var(--text-muted);">${escHtml(a.meta || '')}</span>
      </div>
      <div style="font-weight:600; font-size:0.875rem; margin-bottom:6px;">${escHtml(a.title)}</div>
      <div style="font-size:0.8125rem; color:var(--text-secondary); line-height:1.4;">${escHtml(a.body)}</div>
    </div>
  `).join('');
}

// --- Recent Grades ---
function renderRecentGrades(grades) {
  const tbody = document.getElementById("recentGradesTable");
  if (!tbody) return;

  if (!grades || grades.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:24px;">No recent grades available.</td></tr>';
    return;
  }

  const gradeColor = (g) => {
    if (g.startsWith("A")) return "var(--success)";
    if (g.startsWith("B")) return "var(--info)";
    if (g.startsWith("C")) return "var(--warning)";
    return "var(--danger)";
  };

  tbody.innerHTML = grades.map(g => `
    <tr>
      <td style="color:var(--text-primary);font-weight:500">${escHtml(g.subject)}</td>
      <td>${escHtml(g.type)}</td>
      <td>${escHtml(g.score)}/${escHtml(g.maxScore)}</td>
      <td><span class="badge" style="background:${gradeColor(g.grade)}22;color:${gradeColor(g.grade)}">${escHtml(g.grade)}</span></td>
    </tr>`
  ).join("");
}

// --- Teachers On Leave ---
function renderTeachersOnLeave(teachersOnLeave) {
  const container = document.getElementById('teacherLeaveList');
  if (!container) return;

  container.innerHTML = teachersOnLeave.map((t, i) => `
    <div class="teacher-leave-item anim-right d${i + 1}">
      <div class="teacher-avatar-sm" style="background:${t.color}">${t.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
      <div class="teacher-leave-info">
        <div class="teacher-leave-name">${t.name}</div>
        <div class="teacher-leave-subject">${t.subject}</div>
      </div>
      <span class="badge badge-warning">On Leave</span>
    </div>
  `).join('');
}

// --- Attendance Trend Chart ---
let attendanceChartInstance = null;

function initAttendanceChart(trendData) {
  renderAttendanceChart('week', trendData);

  // Range buttons
  document.querySelectorAll('.chart-range-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chart-range-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAttendanceChart(btn.dataset.range, trendData);
    });
  });
}

function renderAttendanceChart(range, trendData) {
  const canvas = document.getElementById('attendanceChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const data = trendData ? trendData[range] : null;
  if (!data) return;

  if (attendanceChartInstance) attendanceChartInstance.destroy();

  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.parentElement.clientHeight);
  gradient.addColorStop(0, 'rgba(94, 92, 230, 0.3)');
  gradient.addColorStop(1, 'rgba(94, 92, 230, 0)');

  attendanceChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'Attendance %',
        data: data.data,
        borderColor: '#5E5CE6',
        backgroundColor: gradient,
        borderWidth: 2.5,
        tension: 0.4,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#5E5CE6',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 800, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(20, 20, 28, 0.95)',
          titleColor: '#F5F5F7', bodyColor: '#AEAEB2',
          padding: 14, cornerRadius: 10, displayColors: false,
          titleFont: { weight: '600' },
          callbacks: { label: (ctx) => ctx.parsed.y + '% attendance' }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: '#636366', font: { family: 'Inter', size: 11, weight: 500 } }
        },
        y: {
          display: false,
          min: 50, max: 100
        }
      },
      interaction: { mode: 'index', intersect: false }
    }
  });
}

// =========================================================
// FACULTY DASHBOARD — Now async, API-powered
// =========================================================
let _facultyData = null;

async function initFacultyDashboard() {
  _facultyData = await DataService.loadFacultyDashboard();
  
  const src = _facultyData.source;
  if (src === 'api') console.info('[APP] Faculty dashboard loaded from LIVE API ✓');

  // Check if current session is frozen
  const activeSession = _facultyData.sessions && _facultyData.sessions[0];
  if (activeSession && activeSession.is_frozen) {
    _isFrozen = true;
    document.getElementById('startStopSessionBtn').disabled = true;
    document.getElementById('startStopSessionBtn').innerHTML = '<i data-lucide="lock" style="width:14px;height:14px"></i> Session Frozen';
    document.getElementById('freezeCountdown').style.display = 'flex';
    document.getElementById('freezeTimerDisplay').innerText = '00:00:00';
    document.getElementById('freezeTimerDisplay').parentElement.style.background = 'rgba(255, 69, 58, 0.2)';
    showToast('This session is frozen. Contact Admin to unlock.', 'danger');
  }

  renderFacultyStats(_facultyData.facultyStudents || MOCK_DATA.facultyStudents);
  renderFacultyStudentList(_facultyData.facultyStudents || MOCK_DATA.facultyStudents);
  renderFacultyChart(_facultyData.facultyStudents || MOCK_DATA.facultyStudents);
  startSessionTimer();
}

let _isFrozen = false;

function renderFacultyStats(students) {
  const container = document.getElementById('facultyStats');
  if (!container) return;

  const total = students.length;
  const present = students.filter(s => s.present).length;
  const absent = total - present;
  const pct = Math.round((present / total) * 100);

  const stats = [
    { icon: 'users', label: 'Total Students', value: total, iconClass: 'accent' },
    { icon: 'user-check', label: 'Present', value: present, iconClass: 'success' },
    { icon: 'user-x', label: 'Absent', value: absent, iconClass: 'danger' },
    { icon: 'percent', label: 'Attendance %', value: pct + '%', iconClass: 'info' }
  ];

  container.innerHTML = stats.map((s, i) => {
    const delayClass = `d${Math.min(i + 1, 8)}`;
    return `
    <div class="stat-card anim-up ${delayClass}">
      <div class="stat-card-icon ${s.iconClass}"><i data-lucide="${s.icon}"></i></div>
      <div class="stat-card-value">${s.value}</div>
      <div class="stat-card-label">${s.label}</div>
    </div>`;
  }).join('');

  if (window.lucide) lucide.createIcons();
}

function renderFacultyStudentList(students) {
  const container = document.getElementById('facultyStudentList');
  if (!container) return;

  container.innerHTML = students.map((student, i) => {
    const delayClass = `d${Math.min(i + 1, 8)}`;
    return `
    <div class="student-attendance-row anim-up ${delayClass}">
      <div class="student-info">
        <span class="student-roll">${student.roll}</span>
        <span class="student-name-text">${student.name}</span>
      </div>
      <button class="toggle-switch ${student.present ? 'active' : ''}"
        aria-label="Toggle ${student.name}"
        onclick="toggleStudent(${i})">
      </button>
    </div>`;
  }).join('');
}

// Global function
window.toggleStudent = function (index) {
  if (_isFrozen) {
    showToast('Cannot modify attendance: Session is frozen', 'danger');
    return;
  }
  const students = (_facultyData && _facultyData.facultyStudents) || MOCK_DATA.facultyStudents;
  students[index].present = !students[index].present;
  renderFacultyStudentList(students);
  renderFacultyStats(students);
  if (window.lucide) lucide.createIcons();
};

// Make these global for faculty.html inline calls
window.renderFacultyStudentList = renderFacultyStudentList;
window.renderFacultyStats = renderFacultyStats;

function renderFacultyChart(students) {
  const canvas = document.getElementById('facultyChart');
  if (!canvas) return;

  const present = students.filter(s => s.present).length;
  const absent = students.length - present;

  new Chart(canvas.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: ['Present', 'Absent'],
      datasets: [{
        data: [present, absent],
        backgroundColor: ['rgba(48, 209, 88, 0.8)', 'rgba(255, 69, 58, 0.8)'],
        borderColor: ['rgba(48, 209, 88, 1)', 'rgba(255, 69, 58, 1)'],
        borderWidth: 1,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      animation: { animateRotate: true, duration: 1000 },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#AEAEB2', padding: 16,
            font: { family: 'Inter', size: 12, weight: 500 },
            usePointStyle: true, pointStyleWidth: 10
          }
        }
      }
    }
  });
}

// Session Timer
function startSessionTimer() {
  const display = document.getElementById('sessionTimerDisplay');
  if (!display) return;
  let seconds = 0;
  setInterval(() => {
    seconds++;
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    display.textContent = m + ':' + s;
  }, 1000);
}

// =========================================================
// ADMIN DASHBOARD — Now async, API-powered
// =========================================================
let _adminData = null;

async function initAdminDashboard() {
  const statsContainer = document.getElementById('adminStats');
  if (statsContainer) statsContainer.innerHTML = '<div class="loading-shimmer" style="height:80px;border-radius:16px;grid-column:1/-1"></div>';

  _adminData = await DataService.loadAdminDashboard();

  const src = _adminData.source;
  if (src === 'api') console.info('[APP] Admin dashboard loaded from LIVE API ✓');

  renderAdminStats(_adminData);
  renderAdminUsersTable(_adminData.adminUsers || MOCK_DATA.adminUsers);
  renderAdminCoursesTable(_adminData.adminCourses || MOCK_DATA.adminCourses);
  renderAdminChart(_adminData.adminCourses || MOCK_DATA.adminCourses);
  initBulkImport();
}

function renderAdminStats(data) {
  const container = document.getElementById('adminStats');
  if (!container) return;

  const users = data.adminUsers || MOCK_DATA.adminUsers;
  const courses = data.adminCourses || MOCK_DATA.adminCourses;

  const stats = [
    { icon: 'users', label: 'Total Users', value: users.length, iconClass: 'accent' },
    { icon: 'book-open', label: 'Active Courses', value: courses.length, iconClass: 'success' },
    { icon: 'user-check', label: 'Faculty', value: users.filter(u => u.role === 'Faculty' || u.role === 'Teacher' || u.role === 'teacher').length, iconClass: 'info' },
    { icon: 'alert-circle', label: 'On Leave', value: users.filter(u => u.status === 'on-leave').length, iconClass: 'warning' }
  ];

  container.innerHTML = stats.map((s, i) => {
    const delayClass = `d${Math.min(i + 1, 8)}`;
    return `
    <div class="stat-card anim-up ${delayClass}">
      <div class="stat-card-icon ${s.iconClass}"><i data-lucide="${s.icon}"></i></div>
      <div class="stat-card-value">${s.value}</div>
      <div class="stat-card-label">${s.label}</div>
    </div>`;
  }).join('');

  if (window.lucide) lucide.createIcons();
}

function renderAdminUsersTable(users) {
  const container = document.getElementById('adminUsersTable');
  if (!container) return;

  const roleBadge = (role) => {
    const r = role.toLowerCase();
    const cls = r === 'admin' ? 'danger' : r === 'faculty' || r === 'teacher' ? 'info' : 'accent';
    return `<span class="badge badge-${cls}">${role}</span>`;
  };
  const statusBadge = (status) => {
    const cls = status === 'active' ? 'success' : 'warning';
    return `<span class="badge badge-${cls}">${status === 'active' ? 'Active' : 'On Leave'}</span>`;
  };

  container.innerHTML = `
    <div class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Department</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${users.map((u, i) => {
            const delayClass = `d${Math.min(i + 1, 8)}`;
            return `
            <tr class="anim-right ${delayClass}">
              <td>
                <div class="user-cell">
                  <div class="user-avatar-sm" style="background:${u.color || '#5E5CE6'}">${(u.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
                  <span style="color:var(--text-primary);font-weight:500">${u.name || 'Unknown'}</span>
                </div>
              </td>
              <td>${u.email || ''}</td>
              <td>${roleBadge(u.role || 'Student')}</td>
              <td>${u.department || 'General'}</td>
              <td>${statusBadge(u.status || 'active')}</td>
              <td>
                <div class="flex gap-4">
                  <button class="btn-icon" aria-label="Edit" onclick="editUserRole('${u.uid || ''}')"><i data-lucide="edit-2" style="width:14px;height:14px"></i></button>
                  <button class="btn-icon" aria-label="Delete"><i data-lucide="trash-2" style="width:14px;height:14px"></i></button>
                </div>
              </td>
            </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>`;

  if (window.lucide) lucide.createIcons();
}

// Edit user role (Admin action)
window.editUserRole = async function(uid) {
  if (!uid) return;
  const newRole = prompt('Enter new role (student, teacher, admin):');
  if (!newRole || !['student', 'teacher', 'admin'].includes(newRole.toLowerCase())) {
    showToast('Invalid role. Must be student, teacher, or admin.', 'warning');
    return;
  }
  try {
    await window.adminApi.updateRole(uid, newRole.toLowerCase());
    showToast(`User role updated to ${newRole}`, 'success');
    DataService.clearCache('adminUsers');
    _adminData = await DataService.loadAdminDashboard();
    renderAdminUsersTable(_adminData.adminUsers);
  } catch (err) {
    showToast('Failed to update role: ' + err.message, 'error');
  }
};

function renderAdminCoursesTable(courses) {
  const container = document.getElementById('adminCoursesTable');
  if (!container) return;

  container.innerHTML = `
    <div class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Course Name</th>
            <th>Faculty</th>
            <th>Students</th>
            <th>Semester</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${courses.map((c, i) => {
            const delayClass = `d${Math.min(i + 1, 8)}`;
            return `
            <tr class="anim-right ${delayClass}">
              <td><span style="font-weight:600;color:var(--accent-soft);font-size:0.75rem">${c.code}</span></td>
              <td style="color:var(--text-primary);font-weight:500">${c.name}</td>
              <td>${c.faculty}</td>
              <td>${c.students}</td>
              <td><span class="badge badge-accent">Sem ${c.semester}</span></td>
              <td>
                <div class="flex gap-4">
                  <button class="btn-icon" aria-label="View"><i data-lucide="eye" style="width:14px;height:14px"></i></button>
                  <button class="btn-icon" aria-label="Edit"><i data-lucide="edit-2" style="width:14px;height:14px"></i></button>
                </div>
              </td>
            </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>`;

  if (window.lucide) lucide.createIcons();
}

function renderAdminChart(courses) {
  const canvas = document.getElementById('adminChart');
  if (!canvas) return;

  const colors = ['#5E5CE6', '#0A84FF', '#30D158', '#FF9F0A', '#FF453A', '#BF5AF2'];

  new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels: courses.map(c => c.code),
      datasets: [{
        label: 'Students Enrolled',
        data: courses.map(c => c.students),
        backgroundColor: colors.map(c => c + '40'),
        borderColor: colors,
        borderWidth: 1.5,
        borderRadius: 8,
        barPercentage: 0.6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 800, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(20, 20, 28, 0.95)',
          titleColor: '#F5F5F7', bodyColor: '#AEAEB2',
          padding: 14, cornerRadius: 10
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: '#636366', font: { family: 'Inter', size: 11, weight: 600 } }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          border: { display: false },
          ticks: { color: '#3A3A3C', font: { family: 'Inter', size: 10 } }
        }
      }
    }
  });
}

/* =========================================================
   BULK IMPORT LOGIC
   Dropzone, CSV Parsing, Preview, and API Import
   ========================================================= */
let _importedRows = [];

function initBulkImport() {
  const dropzone = document.getElementById('csvDropzone');
  const fileInput = document.getElementById('csvFileInput');
  if (!dropzone || !fileInput) return;

  // Click to open file picker
  dropzone.addEventListener('click', () => fileInput.click());

  // File selected
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleCSVFile(e.target.files[0]);
  });

  // Drag & drop
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    if (e.dataTransfer.files.length > 0) handleCSVFile(e.dataTransfer.files[0]);
  });

  // Template download
  document.getElementById('downloadTemplateBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    const template = 'email,name,role,department\nstudent@college.edu,Student Name,student,CS\nfaculty@college.edu,Faculty Name,teacher,CS\n';
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'attendx_import_template.csv';
    a.click(); URL.revokeObjectURL(url);
    showToast('Template downloaded', 'success');
  });

  // Clear
  document.getElementById('clearImportBtn')?.addEventListener('click', () => {
    _importedRows = [];
    document.getElementById('importPreviewArea').style.display = 'none';
    document.getElementById('csvDropzone').style.display = '';
    fileInput.value = '';
  });

  // Execute Import
  document.getElementById('executeImportBtn')?.addEventListener('click', async () => {
    if (_importedRows.length === 0) return;
    showToast(`Importing ${_importedRows.length} users...`, 'info');
    try {
      const result = await window.adminApi?.bulkImport(_importedRows);
      if (result) {
        showToast(`${result.created} users imported! ${result.errors?.length || 0} errors`, result.errors?.length ? 'warning' : 'success');
        if (result.errors?.length > 0) {
          console.warn('Import errors:', result.errors);
        }
      }
    } catch (e) {
      console.error('Bulk import failed:', e);
      showToast('Import failed — check console for details', 'error');
    }
  });
}

function handleCSVFile(file) {
  if (!file.name.endsWith('.csv')) {
    showToast('Please upload a .csv file', 'error');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    showToast('File size must be under 5MB', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const lines = e.target.result.split('\n').filter(l => l.trim());
    if (lines.length < 2) {
      showToast('CSV must have a header row and at least one data row', 'error');
      return;
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const emailIdx = headers.indexOf('email');
    const nameIdx = headers.indexOf('name');
    const roleIdx = headers.indexOf('role');
    const deptIdx = headers.indexOf('department');

    if (emailIdx === -1 || nameIdx === -1) {
      showToast('CSV must have "email" and "name" columns', 'error');
      return;
    }

    _importedRows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim());
      if (!cols[emailIdx]) continue;
      _importedRows.push({
        email: cols[emailIdx],
        name: cols[nameIdx] || '',
        role: cols[roleIdx] || 'student',
        department: cols[deptIdx] || ''
      });
    }

    // Show preview
    document.getElementById('csvDropzone').style.display = 'none';
    document.getElementById('importPreviewArea').style.display = '';
    document.getElementById('importFileName').textContent = file.name;
    document.getElementById('importRowCount').textContent = _importedRows.length + ' rows';

    const previewTable = document.getElementById('importPreviewTable');
    previewTable.innerHTML = `
    <div class="table-container">
      <table class="admin-table">
        <thead><tr><th>#</th><th>Email</th><th>Name</th><th>Role</th><th>Department</th></tr></thead>
        <tbody>
          ${_importedRows.slice(0, 50).map((r, i) => `
            <tr>
              <td style="color:var(--text-faint)">${i + 1}</td>
              <td style="color:var(--text-primary);font-weight:500">${r.email}</td>
              <td>${r.name}</td>
              <td><span class="badge badge-${r.role === 'admin' ? 'danger' : r.role === 'teacher' ? 'accent' : 'success'}">${r.role}</span></td>
              <td style="color:var(--text-muted)">${r.department}</td>
            </tr>`).join('')}
          ${_importedRows.length > 50 ? `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);font-size:.8125rem;">... and ${_importedRows.length - 50} more rows</td></tr>` : ''}
        </tbody>
      </table>
    </div>`;

    showToast(`${_importedRows.length} rows parsed — review and import`, 'info');
  };
  reader.readAsText(file);
}
