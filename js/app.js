/* =========================================================
   APP.JS — Complete Premium Dashboard Logic
   All 3 dashboards · Animations · Charts · Toasts
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) lucide.createIcons();

  // Detect page & init
  const page = detectPage();
  if (page === 'student') initStudentDashboard();
  if (page === 'faculty') initFacultyDashboard();
  if (page === 'admin') initAdminDashboard();

  // Common
  initSidebarToggle();
  initToastSystem();
  initToggleSwitches();
});

function detectPage() {
  const p = window.location.pathname.toLowerCase();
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
    btn.addEventListener('click', () => sidebar.classList.toggle('open'));
    // Close on overlay click
    sidebar.addEventListener('click', (e) => {
      if (e.target === sidebar) sidebar.classList.remove('open');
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

    const icons = { success: 'check-circle', error: 'x-circle', warning: 'alert-triangle', info: 'info' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i data-lucide="${icons[type] || icons.info}" style="width:18px;height:18px;flex-shrink:0;color:var(--${type === 'error' ? 'danger' : type})"></i>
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
// STUDENT DASHBOARD
// =========================================================
function initStudentDashboard() {
  renderStudentStats();
  renderAttendanceCards();
  renderProgressRing();
  renderTimetable();
  renderAnnouncements();
  renderTeachersOnLeave();
  initAttendanceChart();
}

// --- Stats ---
function renderStudentStats() {
  const container = document.getElementById('statsRow');
  if (!container) return;

  container.innerHTML = MOCK_DATA.stats.map((s, i) => `
    <div class="stat-card anim-up d${i + 1}">
      <div class="stat-card-icon ${s.iconClass}"><i data-lucide="${s.icon}"></i></div>
      <div class="stat-card-value" id="statVal${i}">${s.value}</div>
      <div class="stat-card-label">${s.label}</div>
      <span class="stat-card-trend ${s.trendDir}">
        <i data-lucide="${s.trendDir === 'up' ? 'trending-up' : 'trending-down'}" style="width:12px;height:12px"></i>
        ${s.trend}
      </span>
    </div>`).join('');

  if (window.lucide) lucide.createIcons();

  // Animate values
  MOCK_DATA.stats.forEach((s, i) => {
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
function renderAttendanceCards() {
  const container = document.getElementById('attendanceCards');
  if (!container) return;

  container.innerHTML = MOCK_DATA.subjects.map((sub, i) => {
    const pct = Math.round((sub.attended / sub.total) * 100);
    const status = pct >= 85 ? 'good' : pct >= 75 ? 'warning' : 'danger';

    return `
      <div class="subject-card status-${status} anim-up d${(i % 6) + 1}">
        <div class="subject-card-header">
          <div>
            <div class="subject-card-name">${sub.name}</div>
            <div class="subject-card-code">${sub.code}</div>
          </div>
        </div>
        <div class="subject-card-attendance">
          <span class="subject-card-percentage">${pct}</span>
          <span class="subject-card-percent-sign">%</span>
        </div>
        <div class="subject-card-bar">
          <div class="subject-card-bar-fill ${status}" style="width:0%" data-width="${pct}%"></div>
        </div>
        <div class="subject-card-footer">
          <span>${sub.attended} / ${sub.total} classes</span>
          <span>${status === 'good' ? '✓ Safe' : status === 'warning' ? '⚠ Low' : '✕ At Risk'}</span>
        </div>
      </div>`;
  }).join('');

  // Animate bars
  setTimeout(() => {
    document.querySelectorAll('.subject-card-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.width;
    });
  }, 400);
}

// --- Progress Ring ---
function renderProgressRing() {
  const circle = document.getElementById('progressCircle');
  const text = document.getElementById('progressText');
  const presentEl = document.getElementById('presentCount');
  const absentEl = document.getElementById('absentCount');
  if (!circle) return;

  const total = MOCK_DATA.subjects.reduce((a, s) => a + s.total, 0);
  const attended = MOCK_DATA.subjects.reduce((a, s) => a + s.attended, 0);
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
function renderTimetable() {
  const container = document.getElementById('timetableList');
  if (!container) return;

  container.innerHTML = MOCK_DATA.timetable.map((item, i) => {
    const statusBadge = item.status === 'ongoing' ? `<span class="badge badge-accent" style="animation:livePulse 2s infinite">● Live</span>` :
      item.status === 'completed' ? `<span class="badge badge-success">Done</span>` :
        item.status === 'break' ? '' : '';
    const roomBadge = item.room ? `<span class="timetable-room">${item.room}</span>` : '';

    return `
      <div class="timetable-row anim-up d${(i % 7) + 1}">
        <span class="timetable-time">${item.time}</span>
        <span class="timetable-indicator" style="background:${item.color}"></span>
        <div class="timetable-subject">
          <div class="timetable-subject-name">${item.subject}</div>
          ${item.teacher ? `<div class="timetable-subject-teacher">${item.teacher}</div>` : ''}
        </div>
        ${roomBadge}
        <span class="timetable-status">${statusBadge}</span>
      </div>`;
  }).join('');
}

// --- Announcements ---
function renderAnnouncements() {
  const container = document.getElementById('announcementList');
  if (!container) return;

  container.innerHTML = MOCK_DATA.announcements.map((a, i) => `
    <div class="announcement-item anim-right d${i + 1}">
      <span class="announcement-tag ${a.tag}">${a.tag}</span>
      <div class="announcement-title">${a.title}</div>
      <div class="caption" style="margin-bottom:4px">${a.body}</div>
      <div class="announcement-meta">${a.meta}</div>
    </div>
  `).join('');
}

// --- Teachers On Leave ---
function renderTeachersOnLeave() {
  const container = document.getElementById('teacherLeaveList');
  if (!container) return;

  container.innerHTML = MOCK_DATA.teachersOnLeave.map((t, i) => `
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

function initAttendanceChart() {
  renderAttendanceChart('week');

  // Range buttons
  document.querySelectorAll('.chart-range-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chart-range-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAttendanceChart(btn.dataset.range);
    });
  });
}

function renderAttendanceChart(range) {
  const canvas = document.getElementById('attendanceChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const data = MOCK_DATA.attendanceTrend[range];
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
// FACULTY DASHBOARD
// =========================================================
function initFacultyDashboard() {
  renderFacultyStats();
  renderFacultyStudentList();
  renderFacultyChart();
  startSessionTimer();
}

function renderFacultyStats() {
  const container = document.getElementById('facultyStats');
  if (!container) return;

  const total = MOCK_DATA.facultyStudents.length;
  const present = MOCK_DATA.facultyStudents.filter(s => s.present).length;
  const absent = total - present;
  const pct = Math.round((present / total) * 100);

  const stats = [
    { icon: 'users', label: 'Total Students', value: total, iconClass: 'accent' },
    { icon: 'user-check', label: 'Present', value: present, iconClass: 'success' },
    { icon: 'user-x', label: 'Absent', value: absent, iconClass: 'danger' },
    { icon: 'percent', label: 'Attendance %', value: pct + '%', iconClass: 'info' }
  ];

  container.innerHTML = stats.map((s, i) => `
    <div class="stat-card anim-up d${i + 1}">
      <div class="stat-card-icon ${s.iconClass}"><i data-lucide="${s.icon}"></i></div>
      <div class="stat-card-value">${s.value}</div>
      <div class="stat-card-label">${s.label}</div>
    </div>`).join('');

  if (window.lucide) lucide.createIcons();
}

function renderFacultyStudentList() {
  const container = document.getElementById('facultyStudentList');
  if (!container) return;

  container.innerHTML = MOCK_DATA.facultyStudents.map((student, i) => `
    <div class="student-attendance-row anim-up d${(i % 8) + 1}">
      <div class="student-info">
        <span class="student-roll">${student.roll}</span>
        <span class="student-name-text">${student.name}</span>
      </div>
      <button class="toggle-switch ${student.present ? 'active' : ''}"
        aria-label="Toggle ${student.name}"
        onclick="toggleStudent(${i})">
      </button>
    </div>
  `).join('');
}

// Global function
window.toggleStudent = function (index) {
  MOCK_DATA.facultyStudents[index].present = !MOCK_DATA.facultyStudents[index].present;
  renderFacultyStudentList();
  renderFacultyStats();
  if (window.lucide) lucide.createIcons();
};

// Make these global for faculty.html inline calls
window.renderFacultyStudentList = renderFacultyStudentList;
window.renderFacultyStats = renderFacultyStats;

function renderFacultyChart() {
  const canvas = document.getElementById('facultyChart');
  if (!canvas) return;

  const present = MOCK_DATA.facultyStudents.filter(s => s.present).length;
  const absent = MOCK_DATA.facultyStudents.length - present;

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
// ADMIN DASHBOARD
// =========================================================
function initAdminDashboard() {
  renderAdminStats();
  renderAdminUsersTable();
  renderAdminCoursesTable();
  renderAdminChart();
}

function renderAdminStats() {
  const container = document.getElementById('adminStats');
  if (!container) return;

  const stats = [
    { icon: 'users', label: 'Total Users', value: MOCK_DATA.adminUsers.length, iconClass: 'accent' },
    { icon: 'book-open', label: 'Active Courses', value: MOCK_DATA.adminCourses.length, iconClass: 'success' },
    { icon: 'user-check', label: 'Faculty', value: MOCK_DATA.adminUsers.filter(u => u.role === 'Faculty').length, iconClass: 'info' },
    { icon: 'alert-circle', label: 'On Leave', value: MOCK_DATA.adminUsers.filter(u => u.status === 'on-leave').length, iconClass: 'warning' }
  ];

  container.innerHTML = stats.map((s, i) => `
    <div class="stat-card anim-up d${i + 1}">
      <div class="stat-card-icon ${s.iconClass}"><i data-lucide="${s.icon}"></i></div>
      <div class="stat-card-value">${s.value}</div>
      <div class="stat-card-label">${s.label}</div>
    </div>`).join('');

  if (window.lucide) lucide.createIcons();
}

function renderAdminUsersTable() {
  const container = document.getElementById('adminUsersTable');
  if (!container) return;

  const roleBadge = (role) => {
    const cls = role === 'Admin' ? 'danger' : role === 'Faculty' ? 'info' : 'accent';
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
          ${MOCK_DATA.adminUsers.map(u => `
            <tr>
              <td>
                <div class="user-cell">
                  <div class="user-avatar-sm" style="background:${u.color}">${u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
                  <span style="color:var(--text-primary);font-weight:500">${u.name}</span>
                </div>
              </td>
              <td>${u.email}</td>
              <td>${roleBadge(u.role)}</td>
              <td>${u.department}</td>
              <td>${statusBadge(u.status)}</td>
              <td>
                <div class="flex gap-4">
                  <button class="btn-icon" aria-label="Edit"><i data-lucide="edit-2" style="width:14px;height:14px"></i></button>
                  <button class="btn-icon" aria-label="Delete"><i data-lucide="trash-2" style="width:14px;height:14px"></i></button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;

  if (window.lucide) lucide.createIcons();
}

function renderAdminCoursesTable() {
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
          ${MOCK_DATA.adminCourses.map(c => `
            <tr>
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
          `).join('')}
        </tbody>
      </table>
    </div>`;

  if (window.lucide) lucide.createIcons();
}

function renderAdminChart() {
  const canvas = document.getElementById('adminChart');
  if (!canvas) return;

  const courses = MOCK_DATA.adminCourses;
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
