/* =========================================================
   DASHBOARDS/FACULTY.JS — Faculty Dashboard Logic
   Attendance session, student list, charts, session timer
   ========================================================= */

let _facultyData = null;
let _isFrozen = false;

document.addEventListener('DOMContentLoaded', async () => {
  if (detectPage() !== 'faculty') return;
  await initFacultyDashboard();
});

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
