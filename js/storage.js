/**
 * UniConfirm Storage Management
 * Handles all Local Storage operations
 */

// Storage Keys
const STORAGE_KEYS = {
    USERS: 'users',
    COURSES: 'courses',
    ENROLLMENTS: 'enrollments',
    CLASS_CONFIRMATIONS: 'class_confirmations',
    SESSION: 'session'
};

// Initialize default data
function initStorage() {
    // Create default structure if not exists
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.COURSES)) {
        localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ENROLLMENTS)) {
        localStorage.setItem(STORAGE_KEYS.ENROLLMENTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLASS_CONFIRMATIONS)) {
        localStorage.setItem(STORAGE_KEYS.CLASS_CONFIRMATIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SESSION)) {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({}));
    }
}

// Helper: Get data from storage
function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        console.error(`Error reading ${key} from storage:`, error);
        return [];
    }
}

// Helper: Save data to storage
function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        // Trigger custom event for data changes
        window.dispatchEvent(new CustomEvent('storageChange', { 
            detail: { key, data } 
        }));
        return true;
    } catch (error) {
        console.error(`Error saving ${key} to storage:`, error);
        return false;
    }
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Initialize demo data for testing
function initDemoData() {
    initStorage();
    
    // Only add demo data if storage is empty
    if (getData(STORAGE_KEYS.USERS).length === 0) {
        // Demo Users
        const demoUsers = [
            {
                id: generateId(),
                name: 'Dr. Martin',
                email: 'lecturer@uniconfirm.com',
                password: '123456',
                role: 'lecturer'
            },
            {
                id: generateId(),
                name: 'John Student',
                email: 'student@uniconfirm.com',
                password: '123456',
                role: 'student'
            }
        ];
        saveData(STORAGE_KEYS.USERS, demoUsers);
        
        // Demo Courses
        const demoCourses = [
            { id: 'CS101', name: 'Introduction to Computer Science', lecturer_id: demoUsers[0].id },
            { id: 'MATH201', name: 'Calculus II', lecturer_id: demoUsers[0].id },
            { id: 'PHY101', name: 'Physics Fundamentals', lecturer_id: demoUsers[0].id }
        ];
        saveData(STORAGE_KEYS.COURSES, demoCourses);
        
        // Demo Enrollments
        const demoEnrollments = [
            { student_id: demoUsers[1].id, course_id: 'CS101' },
            { student_id: demoUsers[1].id, course_id: 'MATH201' },
            { student_id: demoUsers[1].id, course_id: 'PHY101' }
        ];
        saveData(STORAGE_KEYS.ENROLLMENTS, demoEnrollments);
        
        // Demo Class Confirmations
        const demoConfirmations = [
            {
                id: generateId(),
                course_id: 'CS101',
                status: 'confirmed',
                date: '2026-03-20',
                time: '10:00',
                message: 'Class will be held as scheduled',
                created_by: demoUsers[0].id,
                created_at: new Date().toISOString()
            },
            {
                id: generateId(),
                course_id: 'MATH201',
                status: 'rescheduled',
                date: '2026-03-20',
                time: '12:00',
                message: 'Class will be held 2 hours late',
                created_by: demoUsers[0].id,
                created_at: new Date().toISOString()
            },
            {
                id: generateId(),
                course_id: 'PHY101',
                status: 'cancelled',
                date: '2026-03-20',
                time: '15:00',
                message: 'Class will not be held as scheduled',
                created_by: demoUsers[0].id,
                created_at: new Date().toISOString()
            }
        ];
        saveData(STORAGE_KEYS.CLASS_CONFIRMATIONS, demoConfirmations);
    }
}