/**
 * student-dashboard.js — Student Dashboard Controller
 * Renders stat cards, charts, subjects, schedule, grades, and announcements
 * using either live API data or mock data fallback.
 */

// ── Mock Data (used when API is not available) ─────────────────────────────────
const STUDENT_MOCK = {
  name: "Kamalesh",
  attendance: 87.5,
  gpa: 8.6,
  enrolledCourses: 6,
  classesToday: 5,
  nextClass: "Data Structures — 10:00 AM",
  subjects: [
    { name: "Data Structures", code: "CS201", attendance: 92, present: 23, total: 25, color: "#5E5CE6" },
    { name: "Operating Systems", code: "CS301", attendance: 85, present: 17, total: 20, color: "#0A84FF" },
    { name: "Database Systems", code: "CS202", attendance: 78, present: 18, total: 23, color: "#FF9F0A" },
    { name: "Computer Networks", code: "CS303", attendance: 90, present: 27, total: 30, color: "#30D158" },
    { name: "Math IV", code: "MA201", attendance: 72, present: 13, total: 18, color: "#FF453A" },
    { name: "Soft Skills", code: "HS101", attendance: 95, present: 19, total: 20, color: "#FFD60A" },
  ],
  grades: [
    { subject: "Data Structures", type: "Midterm", score: 42, maxScore: 50, grade: "A" },
    { subject: "Operating Systems", type: "Assignment 3", score: 18, maxScore: 20, grade: "A+" },
    { subject: "Database Systems", type: "Quiz 2", score: 8, maxScore: 10, grade: "A" },
    { subject: "Computer Networks", type: "Lab Exam", score: 35, maxScore: 40, grade: "A" },
    { subject: "Math IV", type: "Midterm", score: 28, maxScore: 50, grade: "C" },
  ],
  schedule: [
    { time: "9:00", period: "AM", subject: "Data Structures", teacher: "Dr. Kumar", room: "LH-201", type: "Lecture", active: false, done: true },
    { time: "10:00", period: "AM", subject: "Operating Systems", teacher: "Prof. Singh", room: "LH-104", type: "Lecture", active: true, done: false },
    { time: "11:00", period: "AM", subject: "Database Systems", teacher: "Dr. Patel", room: "Lab-302", type: "Lab", active: false, done: false },
    { time: "1:00", period: "PM", subject: "Computer Networks", teacher: "Dr. Sharma", room: "LH-105", type: "Lecture", active: false, done: false },
    { time: "3:00", period: "PM", subject: "Math IV", teacher: "Prof. Gupta", room: "LH-301", type: "Tutorial", active: false, done: false },
  ],
  announcements: [
    { title: "Mid-Semester Exam Schedule Released", time: "2 hours ago", type: "announcement", color: "#0A84FF" },
    { title: "Library Extended Hours — Exam Week", time: "5 hours ago", type: "alert", color: "#FF9F0A" },
    { title: "CS201 Assignment 4 Deadline Extended", time: "1 day ago", type: "grade_update", color: "#30D158" },
    { title: "Campus Fest Registrations Open", time: "2 days ago", type: "system", color: "#5E5CE6" },
  ],
  attendanceTrend: {
    week: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      data: [100, 80, 100, 60, 100, 80],
    },
    month: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      data: [92, 88, 85, 90],
    },
    semester: {
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      data: [95, 90, 88, 85, 87, 88],
    },
  },
};

// ── Initialization ─────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  lucide.createIcons();
  setGreeting();
  setDate();
  renderStatCards(STUDENT_MOCK);
  renderSubjectCards(STUDENT_MOCK.subjects);
  renderSchedule(STUDENT_MOCK.schedule);
  renderGrades(STUDENT_MOCK.grades);
  renderAnnouncements(STUDENT_MOCK.announcements);
  initAttendanceChart(STUDENT_MOCK.attendanceTrend);
  initSidebar();
});

// ── Greeting ───────────────────────────────────────────────────────────────────
function setGreeting() {
  const hour = new Date().getHours();
  let greeting = "Good Evening";
  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";

  const el = document.getElementById("greetingText");
  if (el) el.textContent = `${greeting}, ${STUDENT_MOCK.name} 👋`;
}

function setDate() {
  const el = document.getElementById("currentDate");
  if (el) {
    el.textContent = new Date().toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }
}

// ── Stat Cards ─────────────────────────────────────────────────────────────────
function renderStatCards(data) {
  document.getElementById("statAttendance").textContent = `${data.attendance}%`;
  document.getElementById("statGPA").textContent = data.gpa.toFixed(1);
  document.getElementById("statCourses").textContent = data.enrolledCourses;
  document.getElementById("statClassesToday").textContent = data.classesToday;
  document.getElementById("nextClassInfo").textContent = `Next: ${data.nextClass}`;
}

// ── Subject Breakdown Cards ────────────────────────────────────────────────────
function renderSubjectCards(subjects) {
  const container = document.getElementById("subjectCards");
  if (!container) return;

  container.innerHTML = subjects
    .map((s, idx) => {
      // Stagger up to d8
      const delayClass = `d${Math.min(idx + 1, 8)}`;
      return `
    <div class="subject-card anim-up ${delayClass}">
      <div class="subject-card__header">
        <span class="subject-card__name">${s.name}</span>
        <span class="subject-card__code">${s.code}</span>
      </div>
      <div class="subject-card__bar-track">
        <div class="subject-card__bar-fill" style="width:0; background:${s.color}" data-width="${s.attendance}%"></div>
      </div>
      <div class="subject-card__stats">
        <span class="subject-card__pct">${s.attendance}%</span>
        <span class="subject-card__detail">${s.present}/${s.total} classes</span>
      </div>
    </div>`;
    })
    .join("");

  // Animate bars in with the widthFill animation class
  requestAnimationFrame(() => {
    // 50ms delay helps browsers compute the initial 0px width before animating to the target
    setTimeout(() => {
      container.querySelectorAll(".subject-card__bar-fill").forEach((bar) => {
        bar.style.width = bar.dataset.width;
        bar.classList.add("anim-width");
      });
    }, 50);
  });
}

// ── Today's Schedule Timeline ──────────────────────────────────────────────────
function renderSchedule(schedule) {
  const container = document.getElementById("todaySchedule");
  if (!container) return;

  container.innerHTML = schedule
    .map((s, idx) => {
      const delayClass = `d${Math.min(idx + 1, 8)}`;
      return `
    <div class="schedule-item ${s.active ? "schedule-item--active" : ""} anim-right ${delayClass}">
      <div class="schedule-item__time">
        <div class="schedule-item__time-text">${s.time}</div>
        <div class="schedule-item__time-sub">${s.period}</div>
      </div>
      <div class="schedule-item__line">
        <div class="schedule-item__dot"></div>
      </div>
      <div class="schedule-item__info">
        <div class="schedule-item__subject">${s.subject}</div>
        <div class="schedule-item__meta">
          <span>${s.teacher}</span>
          <span>·</span>
          <span>${s.room}</span>
          <span>·</span>
          <span class="badge ${s.type === "Lab" ? "badge-info" : s.type === "Tutorial" ? "badge-warning" : "badge-accent"}" style="font-size:0.5625rem;padding:1px 6px;">${s.type}</span>
        </div>
      </div>
      ${s.done ? '<span class="badge badge-success" style="align-self:center;">Done</span>' : ""}
      ${s.active ? '<span class="badge badge-accent" style="align-self:center;animation:livePulse 2s infinite;">Now</span>' : ""}
    </div>`
    })
    .join("");
}

// ── Recent Grades Table ────────────────────────────────────────────────────────
function renderGrades(grades) {
  const tbody = document.getElementById("recentGradesTable");
  if (!tbody) return;

  const gradeColor = (g) => {
    if (g.startsWith("A")) return "var(--success)";
    if (g.startsWith("B")) return "var(--info)";
    if (g.startsWith("C")) return "var(--warning)";
    return "var(--danger)";
  };

  tbody.innerHTML = grades
    .map((g, idx) => {
      const delayClass = `d${Math.min(idx + 1, 8)}`;
      return `
    <tr class="anim-right ${delayClass}">
      <td style="color:var(--text-primary);font-weight:500">${g.subject}</td>
      <td>${g.type}</td>
      <td>${g.score}/${g.maxScore}</td>
      <td><span class="badge" style="background:${gradeColor(g.grade)}22;color:${gradeColor(g.grade)}">${g.grade}</span></td>
    </tr>`;
    })
    .join("");
}

// ── Announcements ──────────────────────────────────────────────────────────────
function renderAnnouncements(items) {
  const container = document.getElementById("announcementList");
  if (!container) return;

  const iconMap = {
    announcement: "megaphone",
    alert: "alert-circle",
    grade_update: "file-check",
    system: "info",
  };

  container.innerHTML = items
    .map((a, idx) => {
      const delayClass = `d${Math.min(idx + 1, 8)}`;
      return `
    <div class="announcement-item anim-up ${delayClass}">
      <div class="announcement-item__icon" style="background:${a.color}18;color:${a.color}">
        <i data-lucide="${iconMap[a.type] || "info"}"></i>
      </div>
      <div class="announcement-item__body">
        <div class="announcement-item__title">${a.title}</div>
        <div class="announcement-item__time">${a.time}</div>
      </div>
    </div>`;
    })
    .join("");

  lucide.createIcons();
}

// ── Attendance Trend Chart (Powered by ApexCharts) ──────────────────────────
let attendanceChartInstance = null;

function initAttendanceChart(trendData) {
  const chartEl = document.querySelector("#attendanceChart");
  if (!chartEl) return;

  const data = trendData.week;

  const options = {
    series: [{
      name: 'Attendance',
      data: data.data
    }],
    chart: {
      type: 'area',
      height: 260,
      toolbar: { show: false },
      sparkline: { enabled: false },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
        animateOnLegendClick: true,
        dynamicAnimation: {
          enabled: true,
          speed: 350
        }
      },
      background: 'transparent'
    },
    colors: ['#5E5CE6'],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [0, 100]
      }
    },
    dataLabels: { enabled: false },
    stroke: {
      curve: 'smooth',
      width: 3,
      lineCap: 'round'
    },
    grid: {
      borderColor: 'rgba(255, 255, 255, 0.05)',
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
      padding: { top: 0, right: 0, bottom: 0, left: 10 }
    },
    xaxis: {
      categories: data.labels,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: {
          colors: '#636366',
          fontSize: '11px',
          fontFamily: 'Inter, sans-serif'
        }
      }
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 5,
      labels: {
        formatter: (val) => `${val}%`,
        style: {
          colors: '#636366',
          fontSize: '11px'
        }
      }
    },
    tooltip: {
      theme: 'dark',
      x: { show: true },
      y: {
        formatter: (val) => `${val}% Attendance`
      },
      style: {
        fontSize: '12px',
        fontFamily: 'Inter, sans-serif'
      }
    }
  };

  attendanceChartInstance = new ApexCharts(chartEl, options);
  attendanceChartInstance.render();

  // Chart range switcher
  document.querySelectorAll(".chart-range-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chart-range-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const range = btn.dataset.range;
      const d = trendData[range];
      if (d && attendanceChartInstance) {
        attendanceChartInstance.updateSeries([{
          data: d.data
        }]);
        attendanceChartInstance.updateOptions({
          xaxis: { categories: d.labels }
        });
      }
    });
  });
}

// ── Sidebar Toggle ─────────────────────────────────────────────────────────────
function initSidebar() {
  const toggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  if (toggle && sidebar) {
    toggle.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
      document.querySelector(".main-area").classList.toggle("expanded");
    });
  }
}

// ── Logout ─────────────────────────────────────────────────────────────────────
function logout() {
  if (typeof firebase !== "undefined" && firebase.auth) {
    firebase.auth().signOut().then(() => {
      window.location.href = "login.html";
    });
  } else {
    window.location.href = "login.html";
  }
}
