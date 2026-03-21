/* ===================================================================
   STUDENT DASHBOARD — Controller
   ApexCharts for charts, Lucide for icons, mockData.js for data
   =================================================================== */

/* ── Adapt MOCK_DATA → mockStudentData (shape expected by this file) ── */
const mockStudentData = (() => {
  const d = (typeof MOCK_DATA !== 'undefined') ? MOCK_DATA : {};
  return {
    name:              d.student?.name          || 'Student',
    rollNo:            d.student?.rollNo        || '',
    department:        d.student?.department     || '',
    overallAttendance: d.overallAttendance      || 0,
    classesAttended:   d.totalPresent           || 0,
    totalClasses:      (d.totalPresent || 0) + (d.totalAbsent || 0),
    lateArrivals:      (d.studentHourlyLog || []).filter(h => h.late).length,
    weeklyTrend:       d.attendanceTrend?.week?.data || [],
    subjects:          (d.subjects || []).map(s => ({
      name: s.name,
      code: s.code,
      attendance: s.percentage,
      attended: s.attended,
      total: s.total
    })),
    todaysLog:         (d.studentHourlyLog || []).map(h => ({
      time:    h.checkIn || (d.timetable?.find(t => t.subject === h.subject)?.time) || '',
      subject: h.subject,
      status:  h.status
    })),
    todaysSchedule:    (d.timetable || []).map(t => ({
      time:    t.time,
      subject: t.subject,
      teacher: t.teacher,
      room:    t.room,
      status:  t.status === 'completed' ? 'Completed'
             : t.status === 'ongoing'   ? 'Ongoing'
             : 'Upcoming'
    })),
    announcements:     (d.announcements || []).map(a => ({
      title: a.title,
      body:  a.body,
      time:  a.meta || 'Today'
    })),
    teachersOnLeave:   d.teachersOnLeave || []
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  initDashboard();
});

/* ───────────────────────────────────────────────────────────────── */
/*  BOOTSTRAP                                                       */
/* ───────────────────────────────────────────────────────────────── */
function initDashboard() {
  setGreeting();
  renderStatCards();
  renderAttendanceTrendChart();
  renderSubjectBars();
  renderHourlyLog();
  renderScheduleTimeline();
  renderAnnouncements();
  renderTeachersOnLeave();
  initSidebar();
  initPeriodSelector();
  initSearch();
  initThemeToggle();

  // Lucide icon replacement
  if (window.lucide) lucide.createIcons();
}

/* ───────────────────────────────────────────────────────────────── */
/*  GREETING & DATE                                                */
/* ───────────────────────────────────────────────────────────────── */
function setGreeting() {
  const hour = new Date().getHours();
  let greeting = 'Good Morning';
  if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
  else if (hour >= 17) greeting = 'Good Evening';

  const el = document.querySelector('.page-title');
  const nameEl = document.getElementById('studentFirstName');
  if (el && nameEl) {
    const name = mockStudentData?.name?.split(' ')[0] || 'Student';
    nameEl.textContent = name;
    el.innerHTML = `${greeting}, <span>${name}</span> 👋`;
  }

  const dateEl = document.getElementById('currentDate');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  // Schedule date
  const schedDateEl = document.getElementById('scheduleDate');
  if (schedDateEl) {
    schedDateEl.textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric'
    });
  }

  // Sidebar user
  const sidebarName = document.getElementById('sidebarUserName');
  const sidebarAvatar = document.getElementById('sidebarAvatar');
  const navAvatar = document.getElementById('navAvatar');
  const name = mockStudentData?.name || 'Student';
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  if (sidebarName) sidebarName.textContent = name;
  if (sidebarAvatar) sidebarAvatar.textContent = initials;
  if (navAvatar) navAvatar.textContent = initials;
}

/* ───────────────────────────────────────────────────────────────── */
/*  STAT CARDS                                                     */
/* ───────────────────────────────────────────────────────────────── */
function renderStatCards() {
  const container = document.getElementById('statCardsRow');
  if (!container) return;

  const stats = [
    {
      icon: 'check-circle',
      label: 'Total Attendance',
      value: `${mockStudentData.overallAttendance}%`,
      trend: '+2.5%',
      trendDir: 'up',
      variant: 'accent'
    },
    {
      icon: 'calendar-check',
      label: 'Classes Attended',
      value: mockStudentData.classesAttended,
      trend: `of ${mockStudentData.totalClasses}`,
      trendDir: 'up',
      variant: 'success'
    },
    {
      icon: 'calendar-x',
      label: 'Classes Missed',
      value: mockStudentData.totalClasses - mockStudentData.classesAttended,
      trend: `-1.2%`,
      trendDir: 'down',
      variant: 'danger'
    },
    {
      icon: 'clock',
      label: 'Late Arrivals',
      value: mockStudentData.lateArrivals || 4,
      trend: '-3',
      trendDir: 'up',
      variant: 'warning'
    }
  ];

  container.innerHTML = stats.map((s) => `
    <div class="stat-card stat-card--${s.variant}">
      <div class="stat-card__icon"><i data-lucide="${s.icon}"></i></div>
      <div class="stat-card__value">${s.value}</div>
      <div class="stat-card__label">${s.label}</div>
      <div class="stat-card__trend stat-card__trend--${s.trendDir}">
        <i data-lucide="${s.trendDir === 'up' ? 'trending-up' : 'trending-down'}"></i>
        ${s.trend}
      </div>
    </div>
  `).join('');

  // Animate counter
  container.querySelectorAll('.stat-card__value').forEach(el => {
    animateCounter(el);
  });
}

function animateCounter(el) {
  const raw = el.textContent.trim();
  const isPercent = raw.includes('%');
  const target = parseFloat(raw);
  if (isNaN(target)) return;

  const duration = 1200;
  const start = performance.now();
  el.textContent = isPercent ? '0%' : '0';

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);
    el.textContent = isPercent ? `${current}%` : current;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ───────────────────────────────────────────────────────────────── */
/*  ATTENDANCE TREND CHART (ApexCharts)                            */
/* ───────────────────────────────────────────────────────────────── */
function renderAttendanceTrendChart() {
  const el = document.getElementById('trendChart');
  if (!el || typeof ApexCharts === 'undefined') return;

  const data = mockStudentData.weeklyTrend || [78, 82, 85, 80, 88, 92, 87];
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const options = {
    series: [{
      name: 'Attendance %',
      data: data
    }],
    chart: {
      type: 'area',
      height: 270,
      sparkline: { enabled: false },
      toolbar: { show: false },
      background: 'transparent',
      fontFamily: 'Inter, sans-serif',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 1000,
        animateGradually: { enabled: true, delay: 80 }
      }
    },
    colors: ['#5E5CE6'],
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        shadeIntensity: 0.3,
        gradientToColors: ['#64D2FF'],
        opacityFrom: 0.45,
        opacityTo: 0.02,
        stops: [0, 100]
      }
    },
    stroke: {
      curve: 'smooth',
      width: 3
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: labels,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: {
          colors: '#74748A',
          fontSize: '12px',
          fontWeight: 500
        }
      }
    },
    yaxis: {
      min: 50,
      max: 100,
      labels: {
        style: {
          colors: '#74748A',
          fontSize: '12px'
        },
        formatter: v => `${v}%`
      }
    },
    grid: {
      borderColor: 'rgba(255,255,255,0.04)',
      strokeDashArray: 4,
      padding: { top: -10, right: 0, bottom: -5, left: 0 }
    },
    tooltip: {
      theme: 'dark',
      x: { show: true },
      y: { formatter: v => `${v}%` },
      marker: { show: true }
    },
    markers: {
      size: 4,
      colors: ['#5E5CE6'],
      strokeColors: '#1C1C2E',
      strokeWidth: 2,
      hover: { sizeOffset: 3 }
    }
  };

  const chart = new ApexCharts(el, options);
  chart.render();
}

/* ───────────────────────────────────────────────────────────────── */
/*  SUBJECT-WISE BARS                                              */
/* ───────────────────────────────────────────────────────────────── */
function renderSubjectBars() {
  const container = document.getElementById('subjectGrid');
  if (!container) return;

  const subjects = mockStudentData.subjects || [];

  container.innerHTML = subjects.map(s => {
    const pct = s.attendance;
    const level = pct >= 80 ? 'high' : pct >= 65 ? 'medium' : 'low';
    return `
      <div class="subject-row">
        <span class="subject-row__name" title="${s.name}">${s.name}</span>
        <div class="subject-row__bar-wrap">
          <div class="subject-row__bar subject-row__bar--${level}" style="width: 0%;" data-target="${pct}"></div>
        </div>
        <span class="subject-row__pct subject-row__pct--${level}">${pct}%</span>
      </div>
    `;
  }).join('');

  // Animate bars after render
  requestAnimationFrame(() => {
    container.querySelectorAll('.subject-row__bar').forEach(bar => {
      const target = bar.dataset.target;
      setTimeout(() => { bar.style.width = `${target}%`; }, 100);
    });
  });
}

/* ───────────────────────────────────────────────────────────────── */
/*  HOURLY LOG                                                     */
/* ───────────────────────────────────────────────────────────────── */
function renderHourlyLog() {
  const container = document.getElementById('hourlyLog');
  if (!container) return;

  const log = mockStudentData.todaysLog || [];

  container.innerHTML = log.map(entry => {
    const icon = {
      present: 'check-circle',
      absent: 'x-circle',
      late: 'alert-circle',
      pending: 'clock'
    }[entry.status] || 'clock';

    return `
      <div class="hourly-log__item">
        <span class="hourly-log__time">${entry.time}</span>
        <span class="hourly-log__subject">${entry.subject}</span>
        <span class="hourly-log__badge hourly-log__badge--${entry.status}">
          <i data-lucide="${icon}"></i>
          ${entry.status}
        </span>
      </div>
    `;
  }).join('');
}

/* ───────────────────────────────────────────────────────────────── */
/*  SCHEDULE TIMELINE                                              */
/* ───────────────────────────────────────────────────────────────── */
function renderScheduleTimeline() {
  const container = document.getElementById('scheduleTimeline');
  if (!container) return;

  const schedule = mockStudentData.todaysSchedule || [];

  container.innerHTML = schedule.map(s => {
    const statusClass = s.status === 'Ongoing' ? 'ongoing' : s.status === 'Completed' ? 'completed' : 'upcoming';
    const isCurrent = s.status === 'Ongoing';
    return `
      <div class="schedule-item ${isCurrent ? 'schedule-item--current' : ''}">
        <span class="schedule-item__time">${s.time}</span>
        <div class="schedule-item__info">
          <div class="schedule-item__subject">${s.subject}</div>
          <div class="schedule-item__meta">${s.teacher} · ${s.room || 'Room TBD'}</div>
        </div>
        <span class="schedule-item__status schedule-item__status--${statusClass}">${s.status}</span>
      </div>
    `;
  }).join('');
}

/* ───────────────────────────────────────────────────────────────── */
/*  ANNOUNCEMENTS                                                  */
/* ───────────────────────────────────────────────────────────────── */
function renderAnnouncements() {
  const container = document.getElementById('announcementFeed');
  if (!container) return;

  const items = mockStudentData.announcements || [];

  if (items.length === 0) {
    container.innerHTML = `<p style="color: var(--text-tertiary); font-size: 0.85rem;">No new announcements.</p>`;
    return;
  }

  container.innerHTML = items.map(a => `
    <div class="announcement-item">
      <div class="announcement-item__title">${a.title}</div>
      <div class="announcement-item__body">${a.body}</div>
      <div class="announcement-item__time">${a.time || 'Today'}</div>
    </div>
  `).join('');
}

/* ───────────────────────────────────────────────────────────────── */
/*  TEACHERS ON LEAVE                                              */
/* ───────────────────────────────────────────────────────────────── */
function renderTeachersOnLeave() {
  const container = document.getElementById('teachersLeaveList');
  if (!container) return;

  const teachers = mockStudentData.teachersOnLeave || [];

  if (teachers.length === 0) {
    container.innerHTML = `<p style="color: var(--text-tertiary); font-size: 0.85rem;">No faculty on leave today.</p>`;
    return;
  }

  container.innerHTML = teachers.map(t => {
    const initials = t.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    return `
      <div class="teacher-leave-item">
        <div class="teacher-leave-item__avatar">${initials}</div>
        <div class="teacher-leave-item__info">
          <div class="teacher-leave-item__name">${t.name}</div>
          <div class="teacher-leave-item__subject">${t.subject}</div>
        </div>
        <span class="teacher-leave-item__badge">On Leave</span>
      </div>
    `;
  }).join('');
}

/* ───────────────────────────────────────────────────────────────── */
/*  SIDEBAR                                                        */
/* ───────────────────────────────────────────────────────────────── */
function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.getElementById('sidebarToggle');
  const menuBtn = document.getElementById('navMenuBtn');

  if (toggle) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      document.querySelector('.main-area')?.classList.toggle('sidebar-collapsed');
    });
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
    });
  }

  // Active nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

/* ───────────────────────────────────────────────────────────────── */
/*  PERIOD SELECTOR                                                */
/* ───────────────────────────────────────────────────────────────── */
function initPeriodSelector() {
  const btns = document.querySelectorAll('.period-btn');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      // Could re-fetch/render data here based on btn.dataset.period
    });
  });
}

/* ───────────────────────────────────────────────────────────────── */
/*  SEARCH                                                         */
/* ───────────────────────────────────────────────────────────────── */
function initSearch() {
  const input = document.getElementById('navSearch');
  if (!input) return;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = input.value.trim();
      if (q) console.log(`[AttendX] Search: "${q}"`);
    }
  });
}

/* ───────────────────────────────────────────────────────────────── */
/*  THEME TOGGLE                                                   */
/* ───────────────────────────────────────────────────────────────── */
function initThemeToggle() {
  const btn = document.getElementById('themeToggleBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  });
}
