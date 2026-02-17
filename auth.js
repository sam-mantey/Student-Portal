/**
 * Authentication Module for KNUST Student Portal Replica (Real Backend API)
 */

const API_BASE_URL = '/api';

/**
 * Authenticates a user by calling the real backend API
 */
export async function authenticate(usernameInput, idInput, passwordInput) {
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: usernameInput,
                studentId: idInput,
                password: passwordInput
            })
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('knust_session', JSON.stringify(data.student));
            return { success: true, student: data.student };
        } else {
            return { success: false, message: data.message || "Login failed" };
        }
    } catch (error) {
        console.error('API Error during login:', error);
        return { success: false, message: "Could not connect to the backend server. Please make sure it is running." };
    }
}

/**
 * Gets the currently logged in student
 */
export function getCurrentUser() {
    const session = localStorage.getItem('knust_session');
    return session ? JSON.parse(session) : null;
}

/**
 * Logs out the current user
 */
export function logout() {
    localStorage.removeItem('knust_session');
}
