/* =========================================================
   DASHBOARDS/ADMIN.JS — Admin Dashboard Logic
   Users table, courses table, chart, bulk import
   ========================================================= */

let _adminData = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (detectPage() !== 'admin') return;
  await initAdminDashboard();
});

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
                  <button class="btn-icon" aria-label="Edit" onclick="editUserRole('${u.uid || u.email}')"><i data-lucide="edit-2" style="width:14px;height:14px"></i></button>
                  <button class="btn-icon" aria-label="Delete" onclick="deleteUser('${u.uid || u.email}')"><i data-lucide="trash-2" style="width:14px;height:14px"></i></button>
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

window.editUserRole = async function(uid) {
  if (!uid) return;
  const newRole = prompt('Enter new role (student, teacher, admin):');
  if (!newRole || !['student', 'teacher', 'admin'].includes(newRole.toLowerCase())) {
    showToast('Invalid role. Must be student, teacher, or admin.', 'warning');
    return;
  }
  try {
    if (window.adminApi && typeof window.adminApi.updateRole === 'function') {
      await window.adminApi.updateRole(uid, newRole.toLowerCase());
    } else {
      // Fallback: update mock data directly
      const user = MOCK_DATA.adminUsers.find(u => u.uid === uid || u.email === uid);
      if (user) user.role = newRole.charAt(0).toUpperCase() + newRole.slice(1).toLowerCase();
    }
    showToast(`User role updated to ${newRole}`, 'success');
    if (window.DataService) {
      DataService.clearCache('adminUsers');
      _adminData = await DataService.loadAdminDashboard();
    } else {
      _adminData = { adminUsers: MOCK_DATA.adminUsers, adminCourses: MOCK_DATA.adminCourses };
    }
    renderAdminUsersTable(_adminData.adminUsers || MOCK_DATA.adminUsers);
  } catch (err) {
    showToast('Failed to update role: ' + err.message, 'error');
  }
};

window.deleteUser = async function(uid) {
  if (!uid) return;
  if (!confirm('Are you sure you want to delete this user?')) return;
  try {
    if (window.adminApi && typeof window.adminApi.deleteUser === 'function') {
      await window.adminApi.deleteUser(uid);
    } else {
      // Fallback: remove from mock data
      MOCK_DATA.adminUsers = MOCK_DATA.adminUsers.filter(u => u.uid !== uid && u.email !== uid);
    }
    showToast('User deleted', 'success');
    if (window.DataService) {
      DataService.clearCache('adminUsers');
      _adminData = await DataService.loadAdminDashboard();
    } else {
      _adminData = { adminUsers: MOCK_DATA.adminUsers, adminCourses: MOCK_DATA.adminCourses };
    }
    renderAdminUsersTable(_adminData.adminUsers || MOCK_DATA.adminUsers);
  } catch (err) {
    showToast('Failed to delete user: ' + err.message, 'error');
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
   BULK IMPORT — Dropzone, CSV Parsing, Preview, API Import
   ========================================================= */
let _importedRows = [];

function initBulkImport() {
  const dropzone = document.getElementById('csvDropzone');
  const fileInput = document.getElementById('csvFileInput');
  if (!dropzone || !fileInput) return;

  dropzone.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleCSVFile(e.target.files[0]);
  });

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

  document.getElementById('clearImportBtn')?.addEventListener('click', () => {
    _importedRows = [];
    document.getElementById('importPreviewArea').style.display = 'none';
    document.getElementById('csvDropzone').style.display = '';
    fileInput.value = '';
  });

  document.getElementById('executeImportBtn')?.addEventListener('click', async () => {
    if (_importedRows.length === 0) return;
    showToast(`Importing ${_importedRows.length} users...`, 'info');
    try {
      const result = await window.adminApi?.bulkImport(_importedRows);
      if (result) {
        showToast(`${result.created} users imported! ${result.errors?.length || 0} errors`, result.errors?.length ? 'warning' : 'success');
        if (result.errors?.length > 0) console.warn('Import errors:', result.errors);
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
