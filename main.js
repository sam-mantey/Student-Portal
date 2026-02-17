import { authenticate, logout } from './auth.js';

console.log('KNUST Student Portal Replica is running!');

document.addEventListener('DOMContentLoaded', () => {
    // Password visibility toggle logic
    const setupPasswordToggle = (toggleBtnId, inputId) => {
        const toggleBtn = document.getElementById(toggleBtnId);
        const input = document.getElementById(inputId);

        if (toggleBtn && input) {
            toggleBtn.addEventListener('click', () => {
                const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
                input.setAttribute('type', type);

                // Toggle eye icon
                const icon = toggleBtn.querySelector('i');
                if (icon) {
                    icon.classList.toggle('ri-eye-fill');
                    icon.classList.toggle('ri-eye-off-fill');
                }
            });
        }
    };

    setupPasswordToggle('password-addon', 'Password');
    setupPasswordToggle('password-addon1', 'StudentId');

    // Login logic
    const loginBtn = document.getElementById('loginBtnSubmit');
    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            const username = document.getElementById('studentUsername').value;
            const studentId = document.getElementById('StudentId').value;
            const password = document.getElementById('Password').value;
            const loader = document.getElementById('divAjaxLoader1');

            if (!username || !studentId || !password) {
                alert('Please enter Username, Password and Student ID');
                return;
            }

            if (loader) loader.innerHTML = '<div class="spinner-border text-success" role="status"><span class="visually-hidden">Loading...</span></div>';

            // Call real backend API
            authenticate(username, studentId, password).then(result => {
                if (result.success) {
                    window.location.href = '/students/Home/Index';
                } else {
                    if (loader) loader.innerHTML = '';
                    alert(result.message);
                }
            });
        });
    }

    // Global Logout function (for dashboard)
    window.handleLogout = () => {
        logout();
        window.location.href = '/';
    };
});
