/**
 * UniConfirm Lecturer Module
 * Handles lecturer-specific functionality
 */

// Initialize lecturer dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const user = requireAuth('login.html');
    if (!user || user.role !== 'lecturer') {
        alert('Access denied. Lecturer only.');
        window.location.href = 'index.html';
        return;
    }
    
    // Display lecturer name
    document.getElementById('lecturerName').textContent = `Welcome, ${user.name}`;
    
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
    // Load courses
    loadLecturerCourses(user.id);
    
    // Load recent updates
    loadRecentUpdates();
    
    // Handle form submission
    document.getElementById('classUpdateForm').addEventListener('submit', function(e) {
        e.preventDefault();
        createClassUpdate(user.id);
    });
    
    // Listen for storage changes
    window.addEventListener('storageChange', function() {
        loadRecentUpdates();
        showNotification('New update detected!', 'info');
    });
});

// Load courses for lecturer
function loadLecturerCourses(lecturerId) {
    const courses = getData(STORAGE_KEYS.COURSES);
    const lecturerCourses = courses.filter(c => c.lecturer_id === lecturerId);
    
    // Populate course select
    const courseSelect = document.getElementById('courseSelect');
    const courseList = document.getElementById('courseList');
    
    courseSelect.innerHTML = '<option value="">Choose a course</option>';
    courseList.innerHTML = '';
    
    lecturerCourses.forEach(course => {
        // Add to select dropdown
        const option = document.createElement('option');
        option.value = course.id;
        option.textContent = `${course.id} - ${course.name}`;
        courseSelect.appendChild(option);
        
        // Add to sidebar list
        const courseItem = document.createElement('div');
        courseItem.className = 'course-card';
        courseItem.innerHTML = `
            <h4>${course.id}</h4>
            <p>${course.name}</p>
        `;
        courseList.appendChild(courseItem);
    });
}

// Create new class update
function createClassUpdate(lecturerId) {
    const courseId = document.getElementById('courseSelect').value;
    const status = document.getElementById('status').value;
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    const message = document.getElementById('message').value;
    
    if (!courseId || !status || !date || !time) {
        alert('Please fill all required fields');
        return;
    }
    
    const confirmations = getData(STORAGE_KEYS.CLASS_CONFIRMATIONS);
    
    const newUpdate = {
        id: generateId(),
        course_id: courseId,
        status: status,
        date: date,
        time: time,
        message: message || 'No additional message',
        created_by: lecturerId,
        created_at: new Date().toISOString()
    };
    
    confirmations.push(newUpdate);
    saveData(STORAGE_KEYS.CLASS_CONFIRMATIONS, confirmations);
    
    // Reset form
    document.getElementById('classUpdateForm').reset();
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
    
    // Show success message
    showNotification('Class update created successfully!', 'success');
    
    // Reload recent updates
    loadRecentUpdates();
}

// Load recent updates
function loadRecentUpdates() {
    const confirmations = getData(STORAGE_KEYS.CLASS_CONFIRMATIONS);
    const courses = getData(STORAGE_KEYS.COURSES);
    
    // Sort by date (newest first)
    const sorted = confirmations.sort((a, b) => 
        new Date(b.created_at) - new Date(a.created_at)
    ).slice(0, 10);
    
    const updatesList = document.getElementById('recentUpdates');
    
    if (sorted.length === 0) {
        updatesList.innerHTML = '<p>No updates yet</p>';
        return;
    }
    
    updatesList.innerHTML = sorted.map(update => {
        const course = courses.find(c => c.id === update.course_id);
        return `
            <div class="course-card">
                <div class="course-code">${update.course_id} - ${course ? course.name : 'Unknown Course'}</div>
                <div>
                    <span class="${getStatusClass(update.status)}">${update.status}</span>
                </div>
                <div>📅 ${formatDate(update.date)} at ${formatTime(update.time)}</div>
                <div>💬 ${update.message}</div>
                <small>Posted: ${new Date(update.created_at).toLocaleString()}</small>
            </div>
        `;
    }).join('');
}