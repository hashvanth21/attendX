/* =========================================================
   DATASERVICE.JS — Live API Data Adapter with Mock Fallback
   Replaces direct MOCK_DATA reads with real backend calls.
   Falls back gracefully to mockData.js when backend is down.
   ========================================================= */

const DataService = (function () {
  // Local cache to prevent redundant API calls during quick navigation
  const cache = new Map();
  const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Helper: Generate deterministic color from a string
   */
  function _getStringColor(str) {
    if (!str) return '#5E5CE6'; // default accent
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - c.length) + c;
  }

  /**
   * Helper: wraps API calls with caching and error fallback — returns data or null on failure.
   */
  async function safeFetch(apiFn, cacheKey = null) {
    if (cacheKey && cache.has(cacheKey)) {
      const cached = cache.get(cacheKey);
      if (Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
      } else {
        cache.delete(cacheKey); // Cache expired
      }
    }
    try {
      const data = await apiFn();
      if (cacheKey) cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (err) {
      console.warn(`[DataService] API call failed, using fallback:`, err.message);
      return null;
    }
  }

  /**
   * STUDENT DASHBOARD DATA
   */
  async function loadStudentDashboard() {
    const profile = await safeFetch(() => window.authApi.getProfile(), 'profile');
    const uid = profile?.uid || 'unknown';

    // Attempt to load analytics from real API
    const analytics = await safeFetch(() => window.api.get(`/analytics/student/${uid}`), `analytics_${uid}`);
    const notifications = await safeFetch(() => window.notificationsApi.list(), 'notifications');

    if (analytics && profile) {
      // Successfully loaded from API
      return {
        source: 'api',
        profile,
        stats: [
          { icon: 'bar-chart-2', label: 'Overall Attendance', value: analytics.overall_percentage + '%', trend: analytics.status === 'Good' ? '+2.1%' : '-1.5%', trendDir: analytics.status === 'Good' ? 'up' : 'down', iconClass: 'accent' },
          { icon: 'calendar', label: 'Total Sessions', value: String(analytics.total_sessions), trend: '', trendDir: 'up', iconClass: 'success' },
          { icon: 'check-circle', label: 'Present', value: String(analytics.present_sessions), trend: '', trendDir: 'up', iconClass: 'info' },
          { icon: 'clock', label: 'Absent', value: String(analytics.total_sessions - analytics.present_sessions), trend: '', trendDir: 'down', iconClass: 'warning' }
        ],
        notifications: notifications || [],
        // These still come from mock until dedicated endpoints exist
        subjects: MOCK_DATA.subjects,
        timetable: MOCK_DATA.timetable,
        announcements: MOCK_DATA.announcements,
        teachersOnLeave: MOCK_DATA.teachersOnLeave,
        attendanceTrend: MOCK_DATA.attendanceTrend,
      };
    }

    // Fallback to mock
    console.info('[DataService] Using MOCK_DATA for Student Dashboard');
    return { source: 'mock', ...MOCK_DATA, profile: MOCK_DATA.student };
  }

  /**
   * FACULTY DASHBOARD DATA
   */
  async function loadFacultyDashboard() {
    const profile = await safeFetch(() => window.authApi.getProfile(), 'profile');
    const today = new Date().toISOString().split('T')[0];
    const sessions = await safeFetch(() => window.sessionsApi.list(today), `sessions_${today}`);

    if (sessions && sessions.length > 0) {
      return {
        source: 'api',
        profile,
        sessions,
        // Faculty student list still uses mock until session-specific student list API is built
        facultyStudents: MOCK_DATA.facultyStudents,
      };
    }

    console.info('[DataService] Using MOCK_DATA for Faculty Dashboard');
    return { source: 'mock', ...MOCK_DATA, profile };
  }

  /**
   * ADMIN DASHBOARD DATA
   */
  async function loadAdminDashboard() {
    const users = await safeFetch(() => window.adminApi.getUsers(), 'adminUsers');
    const overview = await safeFetch(() => window.api.get('/analytics/admin/overview'), 'adminOverview');

    if (users) {
      return {
        source: 'api',
        adminUsers: users.map(u => ({
          uid: u.uid || u.id || '',
          name: u.display_name || u.email?.split('@')[0] || 'User',
          email: u.email || '',
          role: (u.role || 'student').charAt(0).toUpperCase() + (u.role || 'student').slice(1),
          department: u.department || 'General',
          status: u.status || 'active',
          color: _getStringColor(u.email || u.uid || 'fallback')
        })),
        adminCourses: MOCK_DATA.adminCourses, // Until courses API is built
        overview: overview || { total_students: 0, total_teachers: 0, total_courses: 0 }
      };
    }

    console.info('[DataService] Using MOCK_DATA for Admin Dashboard');
    return { source: 'mock', ...MOCK_DATA };
  }

  /**
   * NOTIFICATIONS PAGE DATA
   */
  async function loadNotifications() {
    const notifications = await safeFetch(() => window.notificationsApi.list(), 'notifications');

    if (notifications && notifications.length > 0) {
      return notifications.map((n, i) => ({
        id: n.id || i + 1,
        type: n.type || 'info',
        icon: n.type === 'alert' ? 'alarm-clock' : n.type === 'grade' ? 'award' : 'info',
        title: n.title || 'Notification',
        body: n.body || n.message || '',
        time: n.created_at || 'Just now',
        read: (n.read_by || []).includes(sessionStorage.getItem('userUid')),
        color: n.type === 'alert' ? '#FF9F0A' : '#0A84FF'
      }));
    }

    console.info('[DataService] Using MOCK_DATA for Notifications');
    return MOCK_DATA.notifications;
  }

  /**
   * ANALYTICS PAGE DATA
   */
  async function loadAnalytics() {
    const profile = await safeFetch(() => window.authApi.getProfile(), 'profile');
    const uid = profile?.uid;
    if (!uid) return MOCK_DATA;

    const analytics = await safeFetch(() => window.api.get(`/analytics/student/${uid}`), `analytics_${uid}`);

    if (analytics) {
      return {
        source: 'api',
        analytics,
        // Heatmap and timeline still use mock until dedicated API
        heatmapData: MOCK_DATA.heatmapData,
        studentTimeline: MOCK_DATA.studentTimeline,
        subjects: MOCK_DATA.subjects,
      };
    }

    return { source: 'mock', ...MOCK_DATA };
  }

  /**
   * Clear the cache (useful after mutations like marking attendance)
   */
  function clearCache(key) {
    if (key) {
      cache.delete(key);
    } else {
      cache.clear();
    }
  }

  /**
   * GRADES DATA
   */
  async function loadGrades() {
    const grades = await safeFetch(() => window.gradesApi.getMyGrades(), 'myGrades');
    if (grades && grades.length > 0) {
      return { source: 'api', grades };
    }
    console.info('[DataService] No grades from API, returning empty');
    return { source: 'mock', grades: [] };
  }

  // Public API
  return {
    loadStudentDashboard,
    loadFacultyDashboard,
    loadAdminDashboard,
    loadNotifications,
    loadAnalytics,
    loadGrades,
    clearCache
  };
})();

window.DataService = DataService;
