/* =========================================================
   API.JS — Backend Communication Layer
   ========================================================= */

/**
 * Safe toast wrapper — showToast is defined in app.js after DOMContentLoaded.
 * Prevents crashes when API calls fail before the DOM is fully ready.
 */
function _safeShowToast(msg, type) {
    if (typeof window.showToast === 'function') {
        window.showToast(msg, type);
    } else {
        console.warn(`[Toast fallback] ${(type || 'error').toUpperCase()}: ${msg}`);
    }
}

const API_BASE_URL =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '0.0.0.0' ||
    window.location.protocol === 'file:'
        ? 'http://localhost:8000'
        : 'https://your-render-url.onrender.com'; // Replace with production URL

const api = {
    /**
     * Core Fetch Wrapper
     * Automatically injects the Firebase Authorization header
     */
    request: async (endpoint, options = {}) => {
        const url = `${API_BASE_URL}${endpoint}`;

        // Get JWT from firebase via auth.js (wait for initialization)
        let token = null;
        if (typeof window.waitForAuthReady === 'function') {
            const user = await window.waitForAuthReady();
            if (user) {
                token = await user.getIdToken();
            }
        } else if (typeof window.getIdToken === 'function') {
            token = await window.getIdToken();
        }

        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options.headers,
        };

        try {
            const response = await fetch(url, { ...options, headers });

            if (response.status === 401) {
                const isLocal = sessionStorage.getItem("isLocalSession") === "true";
                if (isLocal) {
                    console.warn('Unauthorized (Local Session) — suppressing redirect.');
                    return null;
                }
                console.warn('Unauthorized — redirecting to login.');
                sessionStorage.clear();
                window.location.href = 'login.html';
                return null;
            }

            // 204 No Content — check before !response.ok (204 IS ok)
            if (response.status === 204) return null;

            if (response.status === 403) {
                console.warn('Forbidden: insufficient permissions.');
                _safeShowToast('Access denied. Insufficient permissions.', 'danger');
                throw new Error('Access denied. Insufficient permissions.');
            }

            if (!response.ok) {
                let errorMsg = `Request failed (${response.status})`;
                try {
                    const errorData = await response.json();
                    errorMsg = errorData.detail || errorMsg;
                } catch (_) { /* body not JSON */ }
                throw new Error(errorMsg);
            }

            return await response.json();
        } catch (error) {
            console.error(`API Error [${endpoint}]:`, error);
            _safeShowToast(error.message, 'danger');
            throw error;
        }
    },

    get:    (endpoint)        => api.request(endpoint, { method: 'GET' }),
    post:   (endpoint, data)  => api.request(endpoint, { method: 'POST',   body: JSON.stringify(data) }),
    put:    (endpoint, data)  => api.request(endpoint, { method: 'PUT',    body: JSON.stringify(data) }),
    patch:  (endpoint, data)  => api.request(endpoint, { method: 'PATCH',  body: JSON.stringify(data) }),
    delete: (endpoint)        => api.request(endpoint, { method: 'DELETE' }),
};

// --- Student Methods ---
const studentApi = {
    list:   ()         => api.get('/students/'),
    get:    (id)       => api.get(`/students/${id}`),
    getMe:  ()         => api.get('/students/me'),
    create: (data)     => api.post('/students/', data),
    update: (id, data) => api.put(`/students/${id}`, data),
    delete: (id)       => api.delete(`/students/${id}`),
};

// --- Courses Methods ---
const coursesApi = {
    list:           ()                            => api.get('/courses/'),
    get:            (id)                          => api.get(`/courses/${id}`),
    getMyCourses:   ()                            => api.get('/courses/my'),
    create:         (data)                        => api.post('/courses/', data),
    update:         (id, data)                    => api.put(`/courses/${id}`, data),
    delete:         (id)                          => api.delete(`/courses/${id}`),
    listSections:   (courseId)                    => api.get(`/courses/${courseId}/sections`),
    createSection:  (courseId, data)              => api.post(`/courses/${courseId}/sections`, data),
    enrollStudent:  (courseId, sectionId, uid)    => api.post(`/courses/${courseId}/enroll?section_id=${sectionId}&student_uid=${uid}`, {}),
};

// --- Timetable Methods ---
const timetableApi = {
    list: (sectionId, day) => {
        let url = '/timetable/?';
        if (sectionId) url += `section_id=${sectionId}&`;
        if (day) url += `day=${day}`;
        return api.get(url);
    },
    getMyTimetable: ()         => api.get('/timetable/my'),
    create:         (data)     => api.post('/timetable/', data),
    update:         (id, data) => api.put(`/timetable/${id}`, data),
    delete:         (id)       => api.delete(`/timetable/${id}`),
};

// --- Teachers Methods ---
const teachersApi = {
    list:          ()         => api.get('/teachers/'),
    get:           (uid)      => api.get(`/teachers/${uid}`),
    getMyClasses:  ()         => api.get('/teachers/my/classes'),
    getMySchedule: ()         => api.get('/teachers/my/schedule'),
    update:        (uid, data)=> api.put(`/teachers/${uid}`, data),
};

// --- Sessions & Attendance Methods ---
const sessionsApi = {
    list:      (date)                   => api.get(`/sessions/?date=${date || ''}`),
    create:    (data)                   => api.post('/sessions/', data),
    start:     (id)                     => api.request(`/sessions/${id}/start`, { method: 'PATCH' }),
    stop:      (id)                     => api.request(`/sessions/${id}/stop`, { method: 'PATCH' }),
    checkin:   (id)                     => api.post(`/sessions/${id}/checkin`, {}),
    getStatus: (id)                     => api.get(`/sessions/${id}/status`),
    override:  (id, studentUid, status) => api.request(`/sessions/${id}/override?student_uid=${studentUid}&status=${status}`, { method: 'PATCH' }),
    unfreeze:  (id, reason)             => api.request(`/sessions/${id}/unfreeze?reason=${encodeURIComponent(reason)}`, { method: 'PATCH' }),
};

// --- Grades Methods ---
const gradesApi = {
    get:        (courseId) => api.get(`/grades/${courseId}`),
    getMyGrades:()         => api.get('/grades/student/me'),
    create:     (data)     => api.post('/grades/', data),
    bulkImport: (grades)   => api.post('/grades/bulk', grades),
    publish:    (id)       => api.request(`/grades/${id}/publish`, { method: 'PATCH' }),
};

// --- Notifications Methods ---
const notificationsApi = {
    list:          ()    => api.get('/notifications/'),
    send:          (data)=> api.post('/notifications/', data),
    markRead:      (id)  => api.request(`/notifications/${id}/read`, { method: 'PATCH' }),
    bulkRead:      ()    => api.request('/notifications/bulk-read', { method: 'PATCH' }),
    getUnreadCount:()    => api.get('/notifications/unread-count'),
};

// --- Analytics Methods ---
const analyticsApi = {
    getStudent:      (uid)       => api.get(`/analytics/student/${uid}`),
    getAdminOverview:()          => api.get('/analytics/admin/overview'),
    getSection:      (sectionId) => api.get(`/analytics/section/${sectionId}`),
};

// --- Admin Methods ---
const adminApi = {
    getUsers:       ()           => api.get('/admin/users'),
    updateRole:     (uid, role)  => api.request(`/admin/users/${uid}/role?role=${role}`, { method: 'PATCH' }),
    getAuditLogs:   ()           => api.get('/admin/audit-logs'),
    unlockSession:  (sessionId)  => api.post(`/admin/sessions/${sessionId}/unlock`, {}),
    bulkImport:     (data)       => api.post('/admin/users/bulk', data),
    deactivateUser: (uid)        => api.request(`/admin/users/${uid}/deactivate`, { method: 'PATCH' }),
};

// --- Exports Methods ---
const exportsApi = {
    attendancePdf: (studentUid) => api.get(`/exports/attendance/${studentUid}`),
    gradesCsv:     (courseId)   => api.get(`/exports/grades/${courseId}`),
};

// --- Auth Methods ---
const authApi = {
    login:         (idToken) => api.post('/auth/login', { token: idToken }),
    getProfile:    ()        => api.get('/auth/me'),
    updateProfile: (data)    => api.request('/auth/me', { method: 'PATCH', body: JSON.stringify(data) }),
};

// Expose all APIs globally
window.api               = api;
window.studentApi        = studentApi;
window.coursesApi        = coursesApi;
window.timetableApi      = timetableApi;
window.teachersApi       = teachersApi;
window.sessionsApi       = sessionsApi;
window.gradesApi         = gradesApi;
window.notificationsApi  = notificationsApi;
window.analyticsApi      = analyticsApi;
window.adminApi          = adminApi;
window.exportsApi        = exportsApi;
window.authApi           = authApi;
