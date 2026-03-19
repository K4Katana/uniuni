/**
 * UniConfirm Student Module
 * Handles student-specific functionality
 */

let refreshInterval;
let lastUpdateCount = 0;

// Initialize student dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const user = requireAuth('login.html');
    if (!user || user.role !== 'student') {
        alert('Access denied. Student only.');
        window.location.href = 'index.html';
        return;
    }
    
    // Display student name
    document.getElementById('studentName').textContent = `Welcome, ${user.name}`;
    
    // Load enrolled courses
    loadEnrolledCourses(user.id);
    
    // Load initial updates
    loadStudentUpdates(user.id);
    
    // Setup filters
    setupFilters(user.id);
    
    // Simulate real-time updates
    startRealTimeSimulation(user.id);
    
    // Handle filter changes
    document.getElementById('filterCourse').addEventListener('change', () => {
        loadStudentUpdates(user.id);
    });
    
    document.getElementById('filterDate').addEventListener('change', () => {
        loadStudentUpdates(user.id);
    });
    
    document.getElementById('filterStatus').addEventListener('change', () => {
        loadStudentUpdates(user.id);
    });
});

// Load enrolled courses for student
function loadEnrolledCourses(studentId) {
    const enrollments = getData(STORAGE_KEYS.ENROLLMENTS);
    const courses = getData(STORAGE_KEYS.COURSES);
    
    const studentEnrollments = enrollments.filter(e => e.student_id === studentId);
    const enrolledCourseIds = studentEnrollments.map(e => e.course_id);
    const enrolledCourses = courses.filter(c => enrolledCourseIds.includes(c.id));
    
    // Populate filter dropdown
    const filterSelect = document.getElementById('filterCourse');
    const courseList = document.getElementById('enrolledCourses');
    
    filterSelect.innerHTML = '<option value="all">All Courses</option>';
    courseList.innerHTML = '';
    
    enrolledCourses.forEach(course => {
        // Add to filter
        const option = document.createElement('option');
        option.value = course.id;
        option.textContent = `${course.id} - ${course.name}`;
        filterSelect.appendChild(option);
        
        // Add to sidebar
        const courseItem = document.createElement('div');
        courseItem.className = 'course-card';
        courseItem.innerHTML = `
            <h4>${course.id}</h4>
            <p>${course.name}</p>
        `;
        courseList.appendChild(courseItem);
    });
}

// Load updates for student's enrolled courses
function loadStudentUpdates(studentId) {
    const enrollments = getData(STORAGE_KEYS.ENROLLMENTS);
    const confirmations = getData(STORAGE_KEYS.CLASS_CONFIRMATIONS);
    const courses = getData(STORAGE_KEYS.COURSES);
    
    // Get student's enrolled courses
    const studentEnrollments = enrollments.filter(e => e.student_id === studentId);
    const enrolledCourseIds = studentEnrollments.map(e => e.course_id);
    
    // Filter confirmations for enrolled courses
    let relevantUpdates = confirmations.filter(c => 
        enrolledCourseIds.includes(c.course_id)
    );
    
    // Apply filters
    const courseFilter = document.getElementById('filterCourse').value;
    const dateFilter = document.getElementById('filterDate').value;
    const statusFilter = document.getElementById('filterStatus').value;
    
    if (courseFilter !== 'all') {
        relevantUpdates = relevantUpdates.filter(u => u.course_id === courseFilter);
    }
    
    if (dateFilter) {
        relevantUpdates = relevantUpdates.filter(u => u.date === dateFilter);
    }
    
    if (statusFilter !== 'all') {
        relevantUpdates = relevantUpdates.filter(u => u.status === statusFilter);
    }
    
    // Sort by date (newest first)
    relevantUpdates.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    // Check for new updates
    if (relevantUpdates.length > lastUpdateCount) {
        showNotification('📢 New class update available!', 'info');
    }
    lastUpdateCount = relevantUpdates.length;
    
    // Display updates
    displayUpdates(relevantUpdates, courses);
}

// Display updates in the UI
function displayUpdates(updates, courses) {
    const updatesList = document.getElementById('updatesList');
    
    if (updates.length === 0) {
        updatesList.innerHTML = '<p>No class updates found</p>';
        return;
    }
    
    updatesList.innerHTML = updates.map(update => {
        const course = courses.find(c => c.id === update.course_id);
        return `
            <div class="course-card">
                <div class="course-code">${update.course_id} - ${course ? course.name : 'Unknown Course'}</div>
                <div>
                    <span class="${getStatusClass(update.status)}">${update.status.toUpperCase()}</span>
                </div>
                <div class="mt-20">
                    <strong>📅 Date:</strong> ${formatDate(update.date)}<br>
                    <strong>⏰ Time:</strong> ${formatTime(update.time)}<br>
                    <strong>💬 Message:</strong> ${update.message}
                </div>
                <small class="mt-20">Updated: ${new Date(update.created_at).toLocaleString()}</small>
            </div>
        `;
    }).join('');
}

// Setup filter event listeners
function setupFilters(studentId) {
    const filterCourse = document.getElementById('filterCourse');
    const filterDate = document.getElementById('filterDate');
    const filterStatus = document.getElementById('filterStatus');
    
    [filterCourse, filterDate, filterStatus].forEach(filter => {
        filter.addEventListener('change', () => {
            loadStudentUpdates(studentId);
        });
    });
}

// Simulate real-time updates
function startRealTimeSimulation(studentId) {
    // Clear any existing interval
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
    
    // Check for updates every 5 seconds
    refreshInterval = setInterval(() => {
        loadStudentUpdates(studentId);
    }, 5000);
}

// Clean up interval when leaving page
window.addEventListener('beforeunload', function() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
});