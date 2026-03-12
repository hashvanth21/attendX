// ===== MOCK DATA =====

const MOCK_DATA = {

    // Student Info
    student: {
        name: 'Kamalesh Kumar',
        initials: 'KS',
        rollNo: 'CS21B1045',
        department: 'Computer Science',
        section: 'A',
        semester: 4,
        year: 2
    },

    // Stats
    stats: [
        { icon: 'trending-up', label: 'Overall Attendance', value: '87.5%', trend: '+2.3% from last week', trendDir: 'up', iconClass: 'accent' },
        { icon: 'calendar-check', label: 'Classes Attended', value: '142', trend: 'Out of 162 total', trendDir: 'up', iconClass: 'success' },
        { icon: 'alert-triangle', label: 'Subjects at Risk', value: '2', trend: 'Below 75% minimum', trendDir: 'down', iconClass: 'warning' },
        { icon: 'award', label: 'Current Streak', value: '12 days', trend: 'Personal best: 18 days', trendDir: 'up', iconClass: 'info' }
    ],

    // Subject Attendance
    subjects: [
        { name: 'Data Structures & Algorithms', code: 'CS201', attended: 38, total: 40, percentage: 95, color: '#22C55E' },
        { name: 'Operating Systems', code: 'CS202', attended: 35, total: 38, percentage: 92, color: '#22C55E' },
        { name: 'Database Management', code: 'CS203', attended: 30, total: 36, percentage: 83, color: '#F59E0B' },
        { name: 'Computer Networks', code: 'CS204', attended: 25, total: 35, percentage: 71, color: '#EF4444' },
        { name: 'Software Engineering', code: 'CS205', attended: 32, total: 38, percentage: 84, color: '#22C55E' },
        { name: 'Discrete Mathematics', code: 'MA201', attended: 28, total: 40, percentage: 70, color: '#EF4444' }
    ],

    // Timetable
    timetable: [
        { time: '09:00', subject: 'Data Structures & Algorithms', teacher: 'Dr. Priya Sharma', room: 'LH-301', color: '#6366F1', status: 'completed' },
        { time: '10:00', subject: 'Operating Systems', teacher: 'Prof. Rajesh Kumar', room: 'LH-205', color: '#22C55E', status: 'ongoing' },
        { time: '11:00', subject: 'Database Management', teacher: 'Dr. Anita Desai', room: 'Lab-102', color: '#F59E0B', status: 'upcoming' },
        { time: '12:00', subject: 'Lunch Break', teacher: '', room: '', color: '#9CA3AF', status: 'break' },
        { time: '13:00', subject: 'Computer Networks', teacher: 'Prof. Vikram Singh', room: 'LH-401', color: '#EF4444', status: 'upcoming' },
        { time: '14:00', subject: 'Software Engineering', teacher: 'Dr. Meena Patel', room: 'LH-202', color: '#3B82F6', status: 'upcoming' },
        { time: '15:00', subject: 'Discrete Mathematics', teacher: 'Prof. Suresh Nair', room: 'LH-103', color: '#8B5CF6', status: 'upcoming' }
    ],

    // Announcements
    announcements: [
        { tag: 'urgent', title: 'Mid-Semester Exams Start March 5th', meta: 'Academic Office • 2 hours ago', body: 'Ensure minimum 75% attendance to be eligible for exams.' },
        { tag: 'info', title: 'Workshop: AI in Healthcare — Free Registration', meta: 'CS Department • 5 hours ago', body: 'Register by Feb 28 for the workshop on March 10.' },
        { tag: 'general', title: 'Library Hours Extended During Exam Period', meta: 'Central Library • 1 day ago', body: 'Library will remain open until 10 PM from March 1-15.' }
    ],

    // Teachers on Leave
    teachersOnLeave: [
        { name: 'Dr. Anita Desai', subject: 'Database Management', color: '#F59E0B' },
        { name: 'Prof. Suresh Nair', subject: 'Discrete Mathematics', color: '#8B5CF6' }
    ],

    // Attendance Trend (Weekly)
    attendanceTrend: {
        week: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], data: [92, 88, 85, 90, 78, 95] },
        month: { labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'], data: [89, 85, 91, 87] },
        semester: { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'], data: [92, 88, 85, 90, 87] }
    },

    // Overall Stats
    overallAttendance: 87.5,
    totalPresent: 142,
    totalAbsent: 20,

    // =========================================================
    // HOURLY ATTENDANCE — Per session status tracking
    // =========================================================
    hourlySessions: [
        {
            hour: 1, time: '09:00–10:00', subject: 'Data Structures & Algorithms',
            code: 'CS201', teacher: 'Dr. Priya Sharma', room: 'LH-301', color: '#6366F1',
            status: 'completed', totalStudents: 65, is_frozen: true
        },
        {
            hour: 2, time: '10:00–11:00', subject: 'Operating Systems',
            code: 'CS202', teacher: 'Prof. Rajesh Kumar', room: 'LH-205', color: '#22C55E',
            status: 'ongoing', totalStudents: 58
        },
        {
            hour: 3, time: '11:00–12:00', subject: 'Database Management',
            code: 'CS203', teacher: 'Dr. Anita Desai', room: 'Lab-102', color: '#F59E0B',
            status: 'upcoming', totalStudents: 62
        },
        {
            hour: 4, time: '13:00–14:00', subject: 'Computer Networks',
            code: 'CS204', teacher: 'Prof. Vikram Singh', room: 'LH-401', color: '#EF4444',
            status: 'upcoming', totalStudents: 60
        },
        {
            hour: 5, time: '14:00–15:00', subject: 'Software Engineering',
            code: 'CS205', teacher: 'Dr. Meena Patel', room: 'LH-202', color: '#3B82F6',
            status: 'upcoming', totalStudents: 55
        },
        {
            hour: 6, time: '15:00–16:00', subject: 'Discrete Mathematics',
            code: 'MA201', teacher: 'Prof. Suresh Nair', room: 'LH-103', color: '#8B5CF6',
            status: 'upcoming', totalStudents: 70
        }
    ],

    // Faculty Students with detailed status for hourly tracking
    facultyStudents: [
        { roll: '001', name: 'Aarav Mehta', present: true, checkIn: '09:02', checkOut: null, status: 'present' },
        { roll: '002', name: 'Bhavya Sharma', present: true, checkIn: '09:00', checkOut: null, status: 'present' },
        { roll: '003', name: 'Chirag Patel', present: false, checkIn: null, checkOut: null, status: 'absent' },
        { roll: '004', name: 'Diya Reddy', present: true, checkIn: '09:14', checkOut: null, status: 'late' },
        { roll: '005', name: 'Eshan Kumar', present: true, checkIn: '09:01', checkOut: null, status: 'present' },
        { roll: '006', name: 'Fatima Khan', present: false, checkIn: null, checkOut: null, status: 'excused' },
        { roll: '007', name: 'Gaurav Mishra', present: true, checkIn: '09:00', checkOut: '09:42', status: 'left-early' },
        { roll: '008', name: 'Harini Bose', present: true, checkIn: '09:03', checkOut: null, status: 'present' },
        { roll: '009', name: 'Ishaan Joshi', present: true, checkIn: '09:00', checkOut: null, status: 'present' },
        { roll: '010', name: 'Janvi Singh', present: true, checkIn: '09:18', checkOut: null, status: 'late' },
        { roll: '011', name: 'Kabir Nair', present: false, checkIn: '09:01', checkOut: '09:25', status: 'bunked' },
        { roll: '012', name: 'Lakshmi Rao', present: true, checkIn: '09:00', checkOut: null, status: 'present' },
        { roll: '013', name: 'Manish Tiwari', present: true, checkIn: '09:05', checkOut: null, status: 'present' },
        { roll: '014', name: 'Neha Gupta', present: true, checkIn: '09:00', checkOut: null, status: 'present' },
        { roll: '015', name: 'Omkar Verma', present: false, checkIn: null, checkOut: null, status: 'absent' },
        { roll: '016', name: 'Prisha Desai', present: true, checkIn: '09:02', checkOut: null, status: 'present' },
        { roll: '017', name: 'Rahul Saxena', present: true, checkIn: '09:00', checkOut: null, status: 'present' },
        { roll: '018', name: 'Sanya Agarwal', present: true, checkIn: '09:12', checkOut: null, status: 'late' },
        { roll: '019', name: 'Tanish Chopra', present: false, checkIn: null, checkOut: null, status: 'absent' },
        { roll: '020', name: 'Uma Pillai', present: true, checkIn: '09:00', checkOut: null, status: 'present' }
    ],

    // Student's personal hourly log for today
    studentHourlyLog: [
        { hour: 1, subject: 'Data Structures & Algorithms', code: 'CS201', checkIn: '09:02', checkOut: '09:58', status: 'present', late: false },
        { hour: 2, subject: 'Operating Systems', code: 'CS202', checkIn: '10:15', checkOut: null, status: 'late', late: true, lateBy: 15 },
        { hour: 3, subject: 'Database Management', code: 'CS203', checkIn: null, checkOut: null, status: 'absent', late: false },
        { hour: 4, subject: 'Computer Networks', code: 'CS204', checkIn: null, checkOut: null, status: 'upcoming', late: false },
        { hour: 5, subject: 'Software Engineering', code: 'CS205', checkIn: null, checkOut: null, status: 'upcoming', late: false },
        { hour: 6, subject: 'Discrete Mathematics', code: 'MA201', checkIn: null, checkOut: null, status: 'upcoming', late: false }
    ],

    // =========================================================
    // HEATMAP DATA — 7 days × 6 hours attendance %
    // =========================================================
    heatmapData: {
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        hours: ['Hour 1\n9–10', 'Hour 2\n10–11', 'Hour 3\n11–12', 'Hour 4\n13–14', 'Hour 5\n14–15', 'Hour 6\n15–16'],
        values: [
            [95, 88, 92, 85, 90, 78],
            [82, 90, 87, 93, 80, 88],
            [91, 85, 79, 88, 95, 82],
            [88, 92, 85, 90, 87, 94],
            [75, 80, 88, 85, 92, 78],
            [92, 87, 91, 83, 88, 95],
            [0, 0, 0, 0, 0, 0]
        ]
    },

    // Per-student timeline for analytics
    studentTimeline: [
        { roll: '001', name: 'Aarav Mehta', h1: 'present', h2: 'present', h3: 'late', h4: 'present', h5: 'present', h6: 'absent', pct: 83 },
        { roll: '002', name: 'Bhavya Sharma', h1: 'present', h2: 'late', h3: 'present', h4: 'present', h5: 'present', h6: 'present', pct: 95 },
        { roll: '003', name: 'Chirag Patel', h1: 'absent', h2: 'absent', h3: 'present', h4: 'bunked', h5: 'present', h6: 'present', pct: 60 },
        { roll: '004', name: 'Diya Reddy', h1: 'late', h2: 'present', h3: 'present', h4: 'present', h5: 'excused', h6: 'present', pct: 88 },
        { roll: '005', name: 'Eshan Kumar', h1: 'present', h2: 'present', h3: 'absent', h4: 'present', h5: 'present', h6: 'present', pct: 90 },
        { roll: '006', name: 'Fatima Khan', h1: 'excused', h2: 'excused', h3: 'present', h4: 'present', h5: 'present', h6: 'present', pct: 85 },
        { roll: '007', name: 'Gaurav Mishra', h1: 'left-early', h2: 'present', h3: 'present', h4: 'absent', h5: 'present', h6: 'bunked', pct: 65 },
        { roll: '008', name: 'Harini Bose', h1: 'present', h2: 'present', h3: 'present', h4: 'present', h5: 'present', h6: 'present', pct: 98 }
    ],

    // =========================================================
    // NOTIFICATIONS
    // =========================================================
    notifications: [
        { id: 1, type: 'alert', icon: 'alarm-clock', title: 'Late Arrival — Hour 2', body: 'You arrived 15 minutes late to Operating Systems. This has been recorded.', time: '10:17 AM', read: false, color: '#FF9F0A' },
        { id: 2, type: 'alert', icon: 'user-x', title: 'Absence Alert — CS203', body: 'You were marked absent for Database Management. Contact faculty if this is incorrect.', time: '11:05 AM', read: false, color: '#FF453A' },
        { id: 3, type: 'academic', icon: 'alert-triangle', title: 'Attendance Risk — CS204', body: 'Computer Networks attendance is at 71%. Minimum required is 75%. Attend next 3 classes.', time: '9:00 AM', read: false, color: '#FF453A' },
        { id: 4, type: 'academic', icon: 'alert-triangle', title: 'Attendance Risk — MA201', body: 'Discrete Mathematics attendance is at 70%. You need 5 more classes to reach 75%.', time: 'Yesterday', read: true, color: '#FF453A' },
        { id: 5, type: 'academic', icon: 'book-open', title: 'Mid-Semester Exams — March 5th', body: 'Ensure minimum 75% attendance. Current status: 87.5%. You are eligible.', time: '2 hours ago', read: true, color: '#5E5CE6' },
        { id: 6, type: 'system', icon: 'check-circle', title: 'Attendance Submitted', body: 'Attendance for CS201 Hour 1 has been successfully submitted by Dr. Priya Sharma.', time: '9:58 AM', read: true, color: '#30D158' },
        { id: 7, type: 'system', icon: 'info', title: 'Schedule Change', body: 'Discrete Mathematics on Friday Feb 21 has been rescheduled to Room LH-205.', time: '2 days ago', read: true, color: '#0A84FF' },
        { id: 8, type: 'alert', icon: 'user-minus', title: 'Bunk Detected — CS202', body: 'System detected that Kabir Nair left Operating Systems at 09:25 AM (35 min early).', time: '10:30 AM', read: false, color: '#FF453A' }
    ],

    // =========================================================
    // POLICY SETTINGS
    // =========================================================
    policySettings: {
        minAttendance: 75,
        warningThreshold: 80,
        lateThresholdMinutes: 10,
        autoNotifyParents: true,
        autoPenaltyBelow: 65,
        autoExcuseEvents: false,
        notifyLateArrivals: true,
        notifyAbsences: true,
        notifyBunking: true,
        notifySystemUpdates: true
    },

    // =========================================================
    // ADMIN MOCK DATA
    // =========================================================
    adminUsers: [
        { name: 'Dr. Priya Sharma', email: 'priya.s@university.edu', role: 'Faculty', department: 'Computer Science', status: 'active', color: '#22C55E' },
        { name: 'Prof. Rajesh Kumar', email: 'rajesh.k@university.edu', role: 'Faculty', department: 'Computer Science', status: 'active', color: '#3B82F6' },
        { name: 'Kamalesh Kumar S', email: 'kamalesh.s@university.edu', role: 'Student', department: 'Computer Science', status: 'active', color: '#6366F1' },
        { name: 'Dr. Anita Desai', email: 'anita.d@university.edu', role: 'Faculty', department: 'Computer Science', status: 'on-leave', color: '#F59E0B' },
        { name: 'Admin User', email: 'admin@university.edu', role: 'Admin', department: 'IT', status: 'active', color: '#EF4444' },
        { name: 'Bhavya Sharma', email: 'bhavya.s@university.edu', role: 'Student', department: 'Computer Science', status: 'active', color: '#8B5CF6' }
    ],

    adminCourses: [
        { code: 'CS201', name: 'Data Structures & Algorithms', faculty: 'Dr. Priya Sharma', students: 65, semester: 4, avgAttendance: 88 },
        { code: 'CS202', name: 'Operating Systems', faculty: 'Prof. Rajesh Kumar', students: 58, semester: 4, avgAttendance: 84 },
        { code: 'CS203', name: 'Database Management', faculty: 'Dr. Anita Desai', students: 62, semester: 4, avgAttendance: 79 },
        { code: 'CS204', name: 'Computer Networks', faculty: 'Prof. Vikram Singh', students: 60, semester: 4, avgAttendance: 71 },
        { code: 'CS205', name: 'Software Engineering', faculty: 'Dr. Meena Patel', students: 55, semester: 4, avgAttendance: 91 },
        { code: 'MA201', name: 'Discrete Mathematics', faculty: 'Prof. Suresh Nair', students: 70, semester: 4, avgAttendance: 73 }
    ],

    // =========================================================
    // GRADES DATA
    // =========================================================
    gradesData: [
        { course_id: 'CS201', course_name: 'Data Structures & Algorithms', assessment_type: 'Mid-Semester', score: 42, max_score: 50, status: 'published', color: '#6366F1' },
        { course_id: 'CS201', course_name: 'Data Structures & Algorithms', assessment_type: 'Assignment 1', score: 18, max_score: 20, status: 'published', color: '#6366F1' },
        { course_id: 'CS201', course_name: 'Data Structures & Algorithms', assessment_type: 'Final Exam', score: 0, max_score: 100, status: 'draft', color: '#6366F1' },
        { course_id: 'CS202', course_name: 'Operating Systems', assessment_type: 'Mid-Semester', score: 38, max_score: 50, status: 'published', color: '#22C55E' },
        { course_id: 'CS202', course_name: 'Operating Systems', assessment_type: 'Lab Test', score: 24, max_score: 25, status: 'published', color: '#22C55E' },
        { course_id: 'CS203', course_name: 'Database Management', assessment_type: 'Mid-Semester', score: 35, max_score: 50, status: 'published', color: '#F59E0B' },
        { course_id: 'CS203', course_name: 'Database Management', assessment_type: 'Project', score: 0, max_score: 30, status: 'draft', color: '#F59E0B' },
        { course_id: 'CS204', course_name: 'Computer Networks', assessment_type: 'Mid-Semester', score: 30, max_score: 50, status: 'published', color: '#EF4444' },
        { course_id: 'CS204', course_name: 'Computer Networks', assessment_type: 'Assignment 1', score: 15, max_score: 20, status: 'published', color: '#EF4444' },
        { course_id: 'CS205', course_name: 'Software Engineering', assessment_type: 'Mid-Semester', score: 44, max_score: 50, status: 'published', color: '#3B82F6' },
        { course_id: 'CS205', course_name: 'Software Engineering', assessment_type: 'Case Study', score: 0, max_score: 25, status: 'draft', color: '#3B82F6' },
        { course_id: 'MA201', course_name: 'Discrete Mathematics', assessment_type: 'Mid-Semester', score: 28, max_score: 50, status: 'published', color: '#8B5CF6' }
    ]
};
