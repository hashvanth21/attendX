/* =========================================================
   API.JS — Backend Communication Layer
   ========================================================= */

const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8000'
    : 'https://your-render-url.onrender.com'; // Replace with production URL

const api = {
    /**
     * Core Fetch Wrapper
     * Automatically injects the Firebase Authorization header
     */
    request: async (endpoint, options = {}) => {
        const url = `${API_BASE_URL}${endpoint}`;

        // Get JWT from auth.js / firebase
        let token = null;
        if (window.getIdToken) {
            token = await window.getIdToken();
        }

        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options.headers
        };

        try {
            const response = await fetch(url, { ...options, headers });

            if (response.status === 401) {
                // Token might be expired or invalid
                console.warn('Unauthorized request. Redirecting to login.');
                // Optional: window.location.href = 'login.html';
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'API request failed');
            }

            // Return null for 204 No Content
            if (response.status === 204) return null;

            return await response.json();
        } catch (error) {
            console.error(`API Error [${endpoint}]:`, error);
            showToast(error.message, 'danger');
            throw error;
        }
    },

    get: (endpoint) => api.request(endpoint, { method: 'GET' }),

    post: (endpoint, data) => api.request(endpoint, {
        method: 'POST',
        body: JSON.stringify(data)
    }),

    put: (endpoint, data) => api.request(endpoint, {
        method: 'PUT',
        body: JSON.stringify(data)
    }),

    delete: (endpoint) => api.request(endpoint, { method: 'DELETE' })
};

// --- Student Specific Methods ---
const studentApi = {
    getAll: () => api.get('/students/'),
    getOne: (id) => api.get(`/students/${id}`),
    create: (data) => api.post('/students/', data),
    update: (id, data) => api.put(`/students/${id}`, data),
    delete: (id) => api.delete(`/students/${id}`)
};

// --- Attendance Specific Methods ---
const attendanceApi = {
    createSession: (data) => api.post('/attendance/sessions', data),
    getSessions: (date) => api.get(`/attendance/sessions/${date}`),
    mark: (data) => api.post('/attendance/mark', data),
    getStatus: (sessionId) => api.get(`/attendance/status/${sessionId}`)
};

window.api = api;
window.studentApi = studentApi;
window.attendanceApi = attendanceApi;
