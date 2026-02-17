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

/**
 * Fallback route to serve index.html for any other requests
 */
app.get('*path', (req, res) => {
    res.sendFile('index.html', { root: '.' });
});

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
