import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { findStudent, logLoginMetadata } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

/**
 * Login Endpoint
 * Captures user metadata and validates credentials against MariaDB
 */
app.post('/api/login', async (req, res) => {
    const { username, studentId } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    try {
        const student = await findStudent(username, studentId);

        if (student) {
            // Log successful attempt
            await logLoginMetadata({
                attempted_id: studentId,
                attempted_username: username,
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
                ip_address: ip,
                user_agent: userAgent,
                status: 'failure'
            });

            return res.status(401).json({
                success: false,
                message: "Invalid Username or Student ID"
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

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
