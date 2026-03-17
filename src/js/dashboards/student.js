/* =========================================================
   DASHBOARDS/STUDENT.JS — Student Dashboard Logic
   All student-specific rendering, stats, charts, and schedule
   ========================================================= */

let _studentData = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (detectPage() !== 'student') return;
  await initStudentDashboard();
});

async function initStudentDashboard() {
  const statsRow = document.getElementById('statsRow');
  if (statsRow) statsRow.innerHTML = '<div class="loading-shimmer" style="height:80px;border-radius:16px;grid-column:1/-1"></div>';

  setGreeting();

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

// --- Subject Attendance Cards ---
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
        y: { display: false, min: 50, max: 100 }
      },
      interaction: { mode: 'index', intersect: false }
    }
  });
}
