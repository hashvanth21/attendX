/* =========================================================
   PAGES.JS — Logic for New Pages
   Attendance · Notifications · Analytics · Reports · Settings
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    const page = detectPageNew();
    if (page === 'attendance') initAttendancePage();
    if (page === 'notifications') initNotificationsPage();
    if (page === 'analytics') initAnalyticsPage();
    if (page === 'reports') initReportsPage();
    if (page === 'settings') initSettingsPage();
});

function detectPageNew() {
    const p = window.location.pathname.toLowerCase();
    if (p.includes('attendance')) return 'attendance';
    if (p.includes('notifications')) return 'notifications';
    if (p.includes('analytics')) return 'analytics';
    if (p.includes('reports')) return 'reports';
    if (p.includes('settings')) return 'settings';
    return null;
}

/* =========================================================
   STATUS HELPERS
   ========================================================= */
const STATUS_LABELS = {
    present: 'Present',
    late: 'Late',
    'left-early': 'Left Early',
    bunked: 'Bunked',
    absent: 'Absent',
    excused: 'Excused',
    upcoming: 'Upcoming'
};

function statusBadge(s) {
    return `<span class="status-badge ${s}">${STATUS_LABELS[s] || s}</span>`;
}

function statusDot(s) {
    return `<span class="status-dot ${s}"></span>`;
}

/* =========================================================
   ATTENDANCE PAGE
   ========================================================= */
let currentSession = 0;
let currentView = 'student';
let lastAction = null;

function initAttendancePage() {
    renderAttendancePageStats();
    renderSessionTabs();
    renderStudentHourlyLog();
    renderFacultyDetailList();
    renderSessionSummary();
    renderLateAlertList();
    if (window.lucide) lucide.createIcons();

    // Export button
    const exportBtn = document.getElementById('exportAttendanceBtn');
    if (exportBtn) exportBtn.addEventListener('click', () => exportCSV());
}

function renderAttendancePageStats() {
    const container = document.getElementById('attendanceStats');
    if (!container) return;
    const log = MOCK_DATA.studentHourlyLog;
    const done = log.filter(h => ['present', 'late', 'left-early', 'bunked', 'absent', 'excused'].includes(h.status));
    const present = log.filter(h => ['present', 'late'].includes(h.status)).length;
    const late = log.filter(h => h.status === 'late').length;
    const absent = log.filter(h => h.status === 'absent').length;

    const stats = [
        { icon: 'clock', label: 'Sessions Today', value: '6', iconClass: 'accent' },
        { icon: 'user-check', label: 'Present', value: present, iconClass: 'success' },
        { icon: 'alarm-clock', label: 'Late Arrivals', value: late, iconClass: 'warning' },
        { icon: 'user-x', label: 'Absent', value: absent, iconClass: 'danger' }
    ];

    container.innerHTML = stats.map((s, i) => `
    <div class="stat-card anim-up d${i + 1}">
      <div class="stat-card-icon ${s.iconClass}"><i data-lucide="${s.icon}"></i></div>
      <div class="stat-card-value">${s.value}</div>
      <div class="stat-card-label">${s.label}</div>
    </div>`).join('');
    if (window.lucide) lucide.createIcons();
}

function renderSessionTabs() {
    const container = document.getElementById('sessionTabs');
    if (!container) return;
    container.innerHTML = MOCK_DATA.hourlySessions.map((s, i) => `
    <button class="session-tab ${i === currentSession ? 'active' : ''}" onclick="selectSession(${i})">
      <span class="session-tab-hour">Hour ${s.hour}</span>
      <span class="session-tab-subject">${s.code}</span>
      <span class="session-tab-time">${s.time}</span>
      <span class="session-tab-status session-status-${s.status}">${s.status === 'ongoing' ? '● Live' : s.status === 'completed' ? '✓ Done' : 'Upcoming'}</span>
    </button>`).join('');
}

window.selectSession = function (index) {
    currentSession = index;
    renderSessionTabs();
    const sess = MOCK_DATA.hourlySessions[index];
    const titleEl = document.getElementById('sessionTitle');
    const metaEl = document.getElementById('sessionMeta');
    if (titleEl) titleEl.textContent = `${sess.code} — ${sess.subject}`;
    if (metaEl) metaEl.textContent = `Hour ${sess.hour} · ${sess.time} · ${sess.room}`;
};

function renderStudentHourlyLog() {
    const container = document.getElementById('studentHourlyLog');
    if (!container) return;

    const log = MOCK_DATA.studentHourlyLog;
    const done = log.filter(h => h.status !== 'upcoming').length;
    const presentEl = document.getElementById('studentPresentBadge');
    if (presentEl) presentEl.textContent = `${done} of 6 tracked`;

    container.innerHTML = log.map((h, i) => {
        const checkInText = h.checkIn ? `<i data-lucide="log-in" style="width:11px;height:11px;color:var(--success)"></i> ${h.checkIn}` : `<span style="color:var(--text-faint)">—</span>`;
        const checkOutText = h.checkOut ? `<i data-lucide="log-out" style="width:11px;height:11px;color:var(--danger)"></i> ${h.checkOut}` : '';
        const lateNote = h.late ? `<span class="status-badge late" style="font-size:0.625rem;">+${h.lateBy}m late</span>` : '';

        return `
      <div class="hourly-log-row anim-up d${(i % 6) + 1}">
        <div class="hourly-log-time">Hour ${i + 1}<br><span style="font-size:.625rem;color:var(--text-faint)">${MOCK_DATA.hourlySessions[i]?.time?.split('–')[0] || ''}</span></div>
        <span class="timetable-indicator" style="background:${MOCK_DATA.hourlySessions[i]?.color || '#636366'}"></span>
        <div class="hourly-log-subject">
          <div class="hourly-log-name">${h.subject}</div>
          <div class="hourly-log-meta"><span>${h.code}</span>${lateNote}</div>
        </div>
        <div class="hourly-log-checkin">${checkInText}${checkOutText ? ' &nbsp;' + checkOutText : ''}</div>
        ${statusBadge(h.status)}
      </div>`;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

function renderFacultyDetailList() {
    const container = document.getElementById('facultyDetailList');
    if (!container) return;

    container.innerHTML = MOCK_DATA.facultyStudents.map((s, i) => {
        const checkInText = s.checkIn ? `In: ${s.checkIn}` : '—';
        const checkOutText = s.checkOut ? ` Out: ${s.checkOut}` : '';
        return `
      <div class="faculty-detail-row">
        <div class="faculty-detail-info">
          <span class="faculty-detail-roll">${s.roll}</span>
          ${statusDot(s.status)}
          <span class="faculty-detail-name">${s.name}</span>
        </div>
        <span class="faculty-detail-time" style="color:var(--text-muted);font-size:.6875rem">${checkInText}${checkOutText}</span>
        <select class="status-select" onchange="updateStudentStatus(${i}, this.value)">
          ${['present', 'late', 'left-early', 'bunked', 'absent', 'excused'].map(opt =>
            `<option value="${opt}" ${s.status === opt ? 'selected' : ''}>${STATUS_LABELS[opt]}</option>`
        ).join('')}
        </select>
      </div>`;
    }).join('');
}

window.updateStudentStatus = function (index, newStatus) {
    lastAction = { index, oldStatus: MOCK_DATA.facultyStudents[index].status };
    MOCK_DATA.facultyStudents[index].status = newStatus;
    MOCK_DATA.facultyStudents[index].present = ['present', 'late', 'left-early'].includes(newStatus);
    const dotEls = document.querySelectorAll('.faculty-detail-row');
    renderFacultyDetailList();
    renderSessionSummary();
    renderLateAlertList();
    if (window.lucide) lucide.createIcons();
    showToast(`${MOCK_DATA.facultyStudents[index].name} → ${STATUS_LABELS[newStatus]}`, 'success');
};

function renderSessionSummary() {
    const container = document.getElementById('sessionSummary');
    if (!container) return;
    const students = MOCK_DATA.facultyStudents;
    const counts = {};
    students.forEach(s => { counts[s.status] = (counts[s.status] || 0) + 1; });

    const rows = [
        { label: 'Present', value: counts['present'] || 0, color: 'var(--success)', status: 'present' },
        { label: 'Late', value: counts['late'] || 0, color: 'var(--warning)', status: 'late' },
        { label: 'Left Early', value: counts['left-early'] || 0, color: 'var(--accent-soft)', status: 'left-early' },
        { label: 'Bunked', value: counts['bunked'] || 0, color: 'var(--danger)', status: 'bunked' },
        { label: 'Absent', value: counts['absent'] || 0, color: 'var(--text-muted)', status: 'absent' },
        { label: 'Excused', value: counts['excused'] || 0, color: 'var(--info)', status: 'excused' }
    ];

    container.innerHTML = rows.map(r => `
    <div class="session-summary-stat">
      <div class="flex items-center gap-10">${statusDot(r.status)}<span style="font-size:.8125rem;color:var(--text-secondary)">${r.label}</span></div>
      <span style="font-size:1.25rem;font-weight:700;color:${r.color}">${r.value}</span>
    </div>`).join('');
}

function renderLateAlertList() {
    const container = document.getElementById('lateAlertList');
    if (!container) return;
    const lateStudents = MOCK_DATA.facultyStudents.filter(s => s.status === 'late' || s.status === 'bunked');

    if (!lateStudents.length) {
        container.innerHTML = `<div style="color:var(--text-muted);font-size:.8125rem;text-align:center;padding:16px 0">No alerts for this session ✓</div>`;
        return;
    }

    container.innerHTML = lateStudents.map(s => `
    <div class="late-alert-item">
      ${statusDot(s.status)}
      <div style="flex:1">
        <div style="font-size:.8125rem;font-weight:500;color:var(--text-primary)">${s.name}</div>
        <div class="caption">${s.status === 'late' ? `Arrived at ${s.checkIn} (+${calcLateMinutes(s.checkIn)} min)` : `Left at ${s.checkOut} (mid-class)`}</div>
      </div>
      ${statusBadge(s.status)}
    </div>`).join('');
}

function calcLateMinutes(checkIn) {
    if (!checkIn) return 0;
    const [h, m] = checkIn.split(':').map(Number);
    return Math.max(0, (h * 60 + m) - (9 * 60 + 10));
}

window.markAllStatus = function (status) {
    MOCK_DATA.facultyStudents.forEach(s => {
        s.status = status;
        s.present = status === 'present';
    });
    renderFacultyDetailList();
    renderSessionSummary();
    renderLateAlertList();
    if (window.lucide) lucide.createIcons();
    showToast(`All students marked as ${STATUS_LABELS[status]}`, 'success');
};

window.undoLastAction = function () {
    if (!lastAction) { showToast('Nothing to undo', 'warning'); return; }
    const s = MOCK_DATA.facultyStudents[lastAction.index];
    s.status = lastAction.oldStatus;
    s.present = ['present', 'late', 'left-early'].includes(lastAction.oldStatus);
    lastAction = null;
    renderFacultyDetailList();
    renderSessionSummary();
    renderLateAlertList();
    if (window.lucide) lucide.createIcons();
    showToast('Action undone', 'info');
};

window.submitSessionAttendance = function () {
    const sess = MOCK_DATA.hourlySessions[currentSession];
    showToast(`Hour ${sess.hour} attendance submitted for ${sess.code}`, 'success');
};

window.switchView = function (view) {
    currentView = view;
    document.getElementById('studentView').style.display = view === 'student' ? '' : 'none';
    document.getElementById('facultyView').style.display = view === 'faculty' ? '' : 'none';
    document.getElementById('studentViewBtn').classList.toggle('active', view === 'student');
    document.getElementById('facultyViewBtn').classList.toggle('active', view === 'faculty');
    if (window.lucide) lucide.createIcons();
};

/* =========================================================
   NOTIFICATIONS PAGE
   ========================================================= */
let activeFilter = 'all';

function initNotificationsPage() {
    renderNotifications('all');
    updateNotifCounts();

    // Filter tabs
    document.querySelectorAll('.filter-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.dataset.filter;
            renderNotifications(activeFilter);
        });
    });

    // Mark all read
    const markAllBtn = document.getElementById('markAllReadBtn');
    if (markAllBtn) {
        markAllBtn.addEventListener('click', () => {
            MOCK_DATA.notifications.forEach(n => n.read = true);
            renderNotifications(activeFilter);
            updateNotifCounts();
            showToast('All notifications marked as read', 'success');
        });
    }

    // Search
    const searchInput = document.getElementById('notifSearch');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            renderNotifications(activeFilter, searchInput.value);
        });
    }
}

function updateNotifCounts() {
    const unread = MOCK_DATA.notifications.filter(n => !n.read).length;
    const unreadEl = document.getElementById('unreadCount');
    if (unreadEl) unreadEl.textContent = unread > 0 ? `${unread} unread notifications` : 'All caught up ✓';

    const types = ['alert', 'academic', 'system'];
    const allCount = document.getElementById('countAll');
    if (allCount) allCount.textContent = MOCK_DATA.notifications.length;
    types.forEach(t => {
        const el = document.getElementById('count' + t.charAt(0).toUpperCase() + t.slice(1));
        if (el) el.textContent = MOCK_DATA.notifications.filter(n => n.type === t).length;
    });
}

function renderNotifications(filter, search = '') {
    const container = document.getElementById('notificationsList');
    if (!container) return;

    let list = MOCK_DATA.notifications;
    if (filter !== 'all') list = list.filter(n => n.type === filter);
    if (search) list = list.filter(n => n.title.toLowerCase().includes(search.toLowerCase()) || n.body.toLowerCase().includes(search.toLowerCase()));

    if (!list.length) {
        container.innerHTML = `<div style="padding:48px 24px;text-align:center;color:var(--text-muted);">
      <i data-lucide="bell-off" style="width:40px;height:40px;opacity:.3;margin-bottom:12px;display:block;margin-left:auto;margin-right:auto;"></i>
      <div style="font-size:.875rem">No notifications found</div></div>`;
        if (window.lucide) lucide.createIcons();
        return;
    }

    container.innerHTML = list.map(n => `
    <div class="notification-item ${n.read ? '' : 'unread'}" onclick="markRead(${n.id})">
      <div class="notification-icon" style="background:${n.color}1a;">
        <i data-lucide="${n.icon}" style="color:${n.color}"></i>
      </div>
      <div class="notification-body">
        <div class="notification-title">${n.title}</div>
        <div class="notification-text">${n.body}</div>
        <div class="notification-time">${n.time}</div>
      </div>
      ${!n.read ? '<div class="notification-unread-dot"></div>' : ''}
    </div>`).join('');

    if (window.lucide) lucide.createIcons();
}

window.markRead = function (id) {
    const notif = MOCK_DATA.notifications.find(n => n.id === id);
    if (notif && !notif.read) {
        notif.read = true;
        renderNotifications(activeFilter);
        updateNotifCounts();
    }
};

/* =========================================================
   ANALYTICS PAGE
   ========================================================= */
function initAnalyticsPage() {
    renderAnalyticsStats();
    renderHeatmap();
    renderStudentTimeline();
    renderAnalyticsSubjectChart();
    renderAnalyticsTrendChart('week');

    document.querySelectorAll('.chart-range-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.chart-range-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderAnalyticsTrendChart(btn.dataset.range);
        });
    });

    if (window.lucide) lucide.createIcons();
}

function renderAnalyticsStats() {
    const container = document.getElementById('analyticsStats');
    if (!container) return;

    const stats = [
        { icon: 'trending-up', label: 'Avg Attendance', value: '87.5%', iconClass: 'accent' },
        { icon: 'alarm-clock', label: 'Late This Sem', value: '8', iconClass: 'warning' },
        { icon: 'user-minus', label: 'Bunk Incidents', value: '2', iconClass: 'danger' },
        { icon: 'check-circle', label: 'Best Streak', value: '18d', iconClass: 'success' }
    ];

    container.innerHTML = stats.map((s, i) => `
    <div class="stat-card anim-up d${i + 1}">
      <div class="stat-card-icon ${s.iconClass}"><i data-lucide="${s.icon}"></i></div>
      <div class="stat-card-value">${s.value}</div>
      <div class="stat-card-label">${s.label}</div>
    </div>`).join('');
    if (window.lucide) lucide.createIcons();
}

function getHeatColor(val) {
    if (val === 0) return 'rgba(255,255,255,0.03)';
    if (val >= 90) return 'rgba(48,209,88,0.75)';
    if (val >= 80) return 'rgba(48,209,88,0.45)';
    if (val >= 70) return 'rgba(255,159,10,0.55)';
    if (val >= 60) return 'rgba(255,69,58,0.45)';
    return 'rgba(255,69,58,0.25)';
}

function renderHeatmap() {
    const container = document.getElementById('heatmapGrid');
    if (!container) return;
    const { days, hours, values } = MOCK_DATA.heatmapData;

    let html = `<table class="heatmap-table"><thead><tr><td style="width:60px"></td>`;
    days.forEach(d => { html += `<td class="heatmap-day-label">${d}</td>`; });
    html += '</tr></thead><tbody>';

    hours.forEach((hour, hi) => {
        html += `<tr><td class="heatmap-hour-label">H${hi + 1}</td>`;
        days.forEach((_, di) => {
            const val = values[di][hi];
            const tooltip = val > 0 ? `${days[di]} H${hi + 1}: ${val}%` : 'No class';
            html += `<td class="heatmap-cell" style="background:${getHeatColor(val)}" title="${tooltip}"></td>`;
        });
        html += '</tr>';
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

function renderStudentTimeline() {
    const container = document.getElementById('studentTimeline');
    if (!container) return;
    const data = MOCK_DATA.studentTimeline;
    const hours = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'];
    const hKeys = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
    const abbrev = { present: 'P', late: 'L', 'left-early': 'LE', bunked: 'B', absent: 'A', excused: 'E' };

    let html = `<table class="timeline-table"><thead><tr>
    <th class="timeline-header-cell" style="text-align:left;padding-right:12px;">Student</th>
    ${hours.map(h => `<th class="timeline-header-cell">${h}</th>`).join('')}
    <th class="timeline-header-cell">%</th>
  </tr></thead><tbody>`;

    data.forEach(s => {
        const pctColor = s.pct >= 85 ? 'var(--success)' : s.pct >= 75 ? 'var(--warning)' : 'var(--danger)';
        html += `<tr>
      <td class="timeline-name-cell">${s.name.split(' ')[0]}</td>
      ${hKeys.map(k => `<td style="padding:2px;"><div class="timeline-cell ${s[k]}">${abbrev[s[k]] || '—'}</div></td>`).join('')}
      <td class="timeline-pct-cell" style="color:${pctColor}">${s.pct}%</td>
    </tr>`;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

let analyticsSubjectChart = null;
function renderAnalyticsSubjectChart() {
    const canvas = document.getElementById('analyticsSubjectChart');
    if (!canvas) return;
    if (analyticsSubjectChart) analyticsSubjectChart.destroy();

    const subjects = MOCK_DATA.subjects;
    const colors = ['#5E5CE6', '#0A84FF', '#30D158', '#FF9F0A', '#FF453A', '#BF5AF2'];

    analyticsSubjectChart = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: subjects.map(s => s.code),
            datasets: [{
                label: 'Attendance %',
                data: subjects.map(s => Math.round(s.attended / s.total * 100)),
                backgroundColor: colors.map(c => c + '30'),
                borderColor: colors,
                borderWidth: 1.5,
                borderRadius: 8,
                barPercentage: 0.6
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 800, easing: 'easeOutQuart' },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(18,18,24,0.95)', titleColor: '#F5F5F7', bodyColor: '#AEAEB2', padding: 12, cornerRadius: 10,
                    callbacks: { label: ctx => ctx.parsed.y + '% attended' }
                }
            },
            scales: {
                x: { grid: { display: false }, border: { display: false }, ticks: { color: '#636366', font: { family: 'Inter', size: 11 } } },
                y: {
                    min: 50, max: 100, grid: { color: 'rgba(255,255,255,0.04)' }, border: { display: false },
                    ticks: { color: '#3A3A3C', font: { family: 'Inter', size: 10 }, callback: v => v + '%' }
                }
            }
        }
    });
}

let analyticsTrendChart = null;
function renderAnalyticsTrendChart(range) {
    const canvas = document.getElementById('analyticsTrendChart');
    if (!canvas) return;
    if (analyticsTrendChart) analyticsTrendChart.destroy();
    const data = MOCK_DATA.attendanceTrend[range];
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 150);
    grad.addColorStop(0, 'rgba(94,92,230,0.3)');
    grad.addColorStop(1, 'rgba(94,92,230,0)');

    analyticsTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Attendance %', data: data.data, borderColor: '#5E5CE6', backgroundColor: grad,
                borderWidth: 2.5, tension: 0.4, fill: true, pointRadius: 0, pointHoverRadius: 6,
                pointHoverBackgroundColor: '#5E5CE6', pointHoverBorderColor: '#fff', pointHoverBorderWidth: 2
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            animation: { duration: 700, easing: 'easeOutQuart' },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(18,18,24,0.95)', titleColor: '#F5F5F7',
                    bodyColor: '#AEAEB2', padding: 12, cornerRadius: 10, displayColors: false,
                    callbacks: { label: ctx => ctx.parsed.y + '% attendance' }
                }
            },
            scales: {
                x: { grid: { display: false }, border: { display: false }, ticks: { color: '#636366', font: { family: 'Inter', size: 11 } } },
                y: { display: false, min: 50, max: 100 }
            },
            interaction: { mode: 'index', intersect: false }
        }
    });
}

/* =========================================================
   REPORTS PAGE
   ========================================================= */
function initReportsPage() {
    renderReportSummary();
    renderReportPreviewTable();
    renderRecentExports();

    // Report type tabs
    document.querySelectorAll('.report-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.report-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const badge = document.getElementById('previewBadge');
            if (badge) badge.textContent = btn.dataset.type.charAt(0).toUpperCase() + btn.dataset.type.slice(1) + ' • Feb 20, 2026';
        });
    });

    // Export buttons
    document.getElementById('btnExportCSV')?.addEventListener('click', () => exportCSV());
    document.getElementById('btnExportXLSX')?.addEventListener('click', () => {
        showToast('Preparing XLSX export...', 'info');
        setTimeout(() => showToast('XLSX export ready — check your downloads', 'success'), 800);
    });
    document.getElementById('btnExportPDF')?.addEventListener('click', () => {
        showToast('Generating PDF report...', 'info');
        setTimeout(() => { window.print(); }, 500);
    });

    // Generate preview
    document.getElementById('generateReportBtn')?.addEventListener('click', () => {
        renderReportPreviewTable();
        showToast('Report preview updated', 'success');
    });

    if (window.lucide) lucide.createIcons();
}

function renderReportSummary() {
    const container = document.getElementById('reportSummary');
    if (!container) return;
    const subjects = MOCK_DATA.subjects;
    const totalClasses = subjects.reduce((a, s) => a + s.total, 0);
    const attended = subjects.reduce((a, s) => a + s.attended, 0);
    const pct = Math.round(attended / totalClasses * 100);

    const rows = [
        { label: 'Student', value: 'Kamalesh Kumar S' },
        { label: 'Roll No', value: 'CS21B1045' },
        { label: 'Period', value: 'Feb 20, 2026' },
        { label: 'Total Classes', value: totalClasses },
        { label: 'Classes Attended', value: attended },
        { label: 'Overall %', value: pct + '%' },
        { label: 'Status', value: pct >= 75 ? '✓ Eligible' : '✕ At Risk' }
    ];

    container.innerHTML = rows.map(r => `
    <div class="report-summary-item">
      <span style="color:var(--text-muted)">${r.label}</span>
      <span style="color:var(--text-primary);font-weight:500">${r.value}</span>
    </div>`).join('');
}

function renderReportPreviewTable() {
    const container = document.getElementById('reportPreviewTable');
    if (!container) return;

    container.innerHTML = `
    <div class="table-container">
      <table class="admin-table">
        <thead>
          <tr><th>Subject</th><th>Code</th><th>Attended</th><th>Total</th><th>%</th><th>Status</th></tr>
        </thead>
        <tbody>
          ${MOCK_DATA.subjects.map(s => {
        const pct = Math.round(s.attended / s.total * 100);
        const cls = pct >= 85 ? 'success' : pct >= 75 ? 'warning' : 'danger';
        return `<tr>
              <td style="color:var(--text-primary);font-weight:500">${s.name}</td>
              <td><span style="color:var(--accent-soft);font-weight:600;font-size:.75rem">${s.code}</span></td>
              <td>${s.attended}</td><td>${s.total}</td>
              <td><strong style="color:var(--text-primary)">${pct}%</strong></td>
              <td><span class="badge badge-${cls}">${pct >= 85 ? 'Safe' : pct >= 75 ? 'Low' : 'At Risk'}</span></td>
            </tr>`;
    }).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderRecentExports() {
    const container = document.getElementById('recentExportsList');
    if (!container) return;
    const items = [
        { icon: 'file-spreadsheet', name: 'Attendance_Feb_Week3.csv', meta: 'CSV • 4.2 KB • Feb 17, 2026', color: '#30D158', bg: 'rgba(48,209,88,0.12)' },
        { icon: 'file-text', name: 'Monthly_Report_Jan.pdf', meta: 'PDF • 128 KB • Feb 1, 2026', color: '#FF453A', bg: 'rgba(255,69,58,0.12)' },
        { icon: 'table', name: 'Semester4_Full.xlsx', meta: 'XLSX • 56 KB • Jan 15, 2026', color: '#0A84FF', bg: 'rgba(10,132,255,0.12)' }
    ];

    container.innerHTML = items.map(item => `
    <div class="recent-export-item">
      <div class="recent-export-icon" style="background:${item.bg};">
        <i data-lucide="${item.icon}" style="color:${item.color}"></i>
      </div>
      <div class="recent-export-info">
        <div class="recent-export-name">${item.name}</div>
        <div class="recent-export-meta">${item.meta}</div>
      </div>
      <button class="btn-icon" aria-label="Download again"><i data-lucide="download" style="width:16px;height:16px"></i></button>
    </div>`).join('');
    if (window.lucide) lucide.createIcons();
}

function exportCSV() {
    const rows = [['Subject', 'Code', 'Attended', 'Total', 'Percentage', 'Status']];
    MOCK_DATA.subjects.forEach(s => {
        const pct = Math.round(s.attended / s.total * 100);
        rows.push([s.name, s.code, s.attended, s.total, pct + '%', pct >= 75 ? 'Eligible' : 'At Risk']);
    });

    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AttendX_Report_Feb2026.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV downloaded successfully!', 'success');
}

window.exportCSV = exportCSV;

/* =========================================================
   SETTINGS PAGE
   ========================================================= */
function initSettingsPage() {
    // Sliders
    setupSlider('minAttendanceSlider', 'minAttendanceVal', v => v + '%');
    setupSlider('warningThresholdSlider', 'warningThresholdVal', v => v + '%');
    setupSlider('lateThresholdSlider', 'lateThresholdVal', v => v + ' min');

    // Save button
    document.getElementById('saveSettingsBtn')?.addEventListener('click', () => {
        showToast('Settings saved successfully!', 'success');
    });

    // Reset button
    document.getElementById('resetSettingsBtn')?.addEventListener('click', () => {
        showToast('Settings reset to defaults', 'warning');
    });

    // Toggle switches
    document.querySelectorAll('.toggle-switch').forEach(btn => {
        btn.addEventListener('click', () => btn.classList.toggle('active'));
    });

    if (window.lucide) lucide.createIcons();
}

function setupSlider(sliderId, valId, formatter) {
    const slider = document.getElementById(sliderId);
    const valEl = document.getElementById(valId);
    if (!slider || !valEl) return;
    slider.addEventListener('input', () => { valEl.textContent = formatter(slider.value); });
}
