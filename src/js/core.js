/* =========================================================
   CORE.JS — Shared Dashboard Utilities
   Sidebar · Toast · Toggle Switches · Animations · Utils
   ========================================================= */

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Lucide Icons
  if (window.lucide) lucide.createIcons();

  // Common utilities always run on dashboard pages
  initSidebarToggle();
  initToastSystem();
  initToggleSwitches();
  loadNavbarUnreadBadge();
});

function detectPage() {
  const p = window.location.pathname.toLowerCase();
  if (p.includes('login') || p.includes('index') || p === '/' || p === '') return 'auth';
  if (p.includes('faculty')) return 'faculty';
  if (p.includes('admin')) return 'admin';
  if (p.includes('student')) return 'student';
  
  const role = sessionStorage.getItem('userRole');
  if (role === 'teacher') return 'faculty';
  if (role === 'admin') return 'admin';
  return 'student';
}

// =========================================================
// Sidebar Toggle
// =========================================================
function initSidebarToggle() {
  const btn = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  if (btn && sidebar) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 1024 && sidebar.classList.contains('open')) {
        if (!sidebar.contains(e.target) && !btn.contains(e.target)) {
          sidebar.classList.remove('open');
        }
      }
    });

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
// Toast Notification System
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

    setTimeout(() => {
      if (toast.parentElement) {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 350);
      }
    }, 4000);
  };
}

// =========================================================
// Toggle Switches
// =========================================================
function initToggleSwitches() {
  document.querySelectorAll('.toggle-switch').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
    });
  });
}

// =========================================================
// Animated Counter
// =========================================================
function animateValue(el, start, end, suffix = '', duration = 800) {
  let current = start;
  const range = end - start;
  const startTime = performance.now();

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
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
// HTML Escape Utility
// =========================================================
function escHtml(str) {
  if (str === null || str === undefined) return '';
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(str).replace(/[&<>"']/g, m => map[m]);
}

// =========================================================
// Navbar Unread Notification Badge
// =========================================================
async function loadNavbarUnreadBadge() {
  try {
    let count = 0;
    if (window.notificationsApi && typeof window.notificationsApi.getUnreadCount === 'function') {
      const result = await window.notificationsApi.getUnreadCount();
      count = (result && result.unread) ? result.unread : 0;
    }
    const dot = document.querySelector('.notification-dot');
    if (dot) {
      dot.style.display = count > 0 ? '' : 'none';
      if (count > 0) dot.setAttribute('data-count', count);
    }
    const sidebarBadge = document.getElementById('sidebarUnreadBadge');
    if (sidebarBadge) sidebarBadge.textContent = count > 0 ? count : '';
  } catch (e) {
    // Silently fail
  }
}
