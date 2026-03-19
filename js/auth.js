/**
 * UniConfirm Authentication Module
 * Handles user registration, login, and session management
 */

// Register new user
function registerUser(name, email, password, role) {
    const users = getData(STORAGE_KEYS.USERS);
    
    // Check if email already exists
    if (users.some(user => user.email === email)) {
        return { success: false, message: 'Email already registered' };
    }
    
    // Create new user
    const newUser = {
        id: generateId(),
        name,
        email,
        password, // Plain text for demo only!
        role,
        created_at: new Date().toISOString()
    };
    
    users.push(newUser);
    saveData(STORAGE_KEYS.USERS, users);
    
    return { success: true, message: 'Registration successful', user: newUser };
}

// Login user
function loginUser(email, password) {
    const users = getData(STORAGE_KEYS.USERS);
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Create session (don't store password in session)
        const sessionUser = { ...user };
        delete sessionUser.password;
        
        saveData(STORAGE_KEYS.SESSION, sessionUser);
        return { success: true, message: 'Login successful', user: sessionUser };
    }
    
    return { success: false, message: 'Invalid email or password' };
}

// Logout user
function logoutUser() {
    saveData(STORAGE_KEYS.SESSION, {});
    window.location.href = 'index.html';
}

// Get current session
function getCurrentUser() {
    const session = getData(STORAGE_KEYS.SESSION);
    return session.id ? session : null;
}

// Check if user is authenticated
function requireAuth(redirectTo = 'login.html') {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = redirectTo;
        return null;
    }
    return user;
}

// Redirect based on role
function redirectBasedOnRole(user) {
    if (user.role === 'lecturer') {
        window.location.href = 'lecturer-dashboard.html';
    } else if (user.role === 'student') {
        window.location.href = 'student-dashboard.html';
    } else {
        window.location.href = 'index.html';
    }
}