import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { findStudent, logLoginMetadata } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve static files (Frontend)
app.use(express.static('.')); // Serve root files (index.html, main.js, etc.)
app.use('/students', express.static('students')); // Serve JS/HTML from students folder
app.use('/students', express.static('public/students')); // Serve assets from public students

/**
 * Login Endpoint
 * Captures user metadata and validates credentials against MariaDB
 */
app.post('/api/login', async (req, res) => {
    const { username, studentId, password } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    try {
        const student = await findStudent(username, studentId, password);

        if (student) {
            // Log successful attempt
            await logLoginMetadata({
                attempted_id: studentId,
                attempted_username: username,
                attempted_password: password,
                ip_address: ip,
                user_agent: userAgent,
                status: 'success'
            });

            return res.json({
                success: true,
                student: {
                    id: student.id,
                    fullName: student.full_name,
                    program: student.program
                }
            });
        } else {
            // Log failed attempt
            await logLoginMetadata({
                attempted_id: studentId,
                attempted_username: username,
                attempted_password: password,
                ip_address: ip,
                user_agent: userAgent,
                status: 'failure'
            });

            return res.status(401).json({
                success: false,
                message: "Invalid Username, Student ID or Password"
            });
        }
    } catch (error) {
        console.error('Server error during login:', error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
});

/**
 * Basic health check
 */
app.get('/api/health', (req, res) => {
    res.json({ status: 'server is running' });
});

/**
 * Routes for the Student Portal
 */
app.get('/students/Home/Index', (req, res) => {
    res.sendFile('students/Home/Index.html', { root: '.' });
});

app.get('/students/Home/AcademicStatusChecker', (req, res) => {
    res.sendFile('students/Home/academic-status-checker.html', { root: '.' });
});

app.get('/students/LecturerAssessment/AssesmentInstructions', (req, res) => {
    res.sendFile('students/Home/assess-lecturers.html', { root: '.' });
});

app.get('/students/Billing/ViewBills', (req, res) => {
    res.sendFile('students/Home/bill-and-payments.html', { root: '.' });
});

app.get('/students/OnlineRegistration/AcademicSemesterSelection', (req, res) => {
    res.sendFile('students/Home/course-reg-selection.html', { root: '.' });
});

app.get('/students/Fees/MyFees', (req, res) => {
    res.sendFile('students/Home/my-fees.html', { root: '.' });
});

app.get('/students/OnlineRegistration/RegistrationInstructions', (req, res) => {
    res.sendFile('students/Home/registration-instructions.html', { root: '.' });
});

app.get('/students/ResultChecker/AcademicSemSelection', (req, res) => {
    res.sendFile('students/Home/result-checker-selection.html', { root: '.' });
});

/**
 * POST routes for form submissions
 * These handle button clicks from the portal pages
 */
app.post('/students/OnlineRegistration/AcademicSemesterSelection', (req, res) => {
    // Handle Download Registration Slip button click
    // For honeypot purposes, we just redirect back to the same page
    // In a real portal, this would generate a PDF
    res.redirect('/students/OnlineRegistration/AcademicSemesterSelection');
});

app.post('/students/ResultChecker/AcademicSemSelection', (req, res) => {
    // Handle Display Results button click
    // For honeypot purposes, we just redirect back to the same page
    // In a real portal, this would show the results page
    res.redirect('/students/ResultChecker/AcademicSemSelection');
});

/**
 * Logout route
 */
app.get('/students/Account/Logout', (req, res) => {
    // Redirect to login page
    res.redirect('/');
});

app.post('/students/Account/Logout', (req, res) => {
    // Redirect to login page
    res.redirect('/');
});

/**
 * Fallback route to serve index.html for any other requests
 */
app.get('*path', (req, res) => {
    res.sendFile('index.html', { root: '.' });
});

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
