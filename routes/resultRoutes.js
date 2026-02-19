
import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/results/metadata - Fetch Academic Years and Semesters
router.get('/metadata', async (req, res) => {
    try {
        const [academicYears] = await pool.query('SELECT * FROM academic_years');
        const [semesters] = await pool.query('SELECT * FROM semesters');

        res.json({ success: true, academicYears, semesters });
    } catch (error) {
        console.error('Error fetching metadata:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// POST /api/results/fetch - Fetch results for a student
router.post('/fetch', async (req, res) => {
    const { studentId, academicYear, academicSemester } = req.body;

    if (!studentId || !academicYear || !academicSemester) {
        return res.status(400).json({ success: false, message: 'Missing required parameters' });
    }

    try {
        // Find user by ID if needed to verify existence
        const [students] = await pool.query('SELECT * FROM students WHERE id = ?', [studentId]);
        if (students.length === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }
        const student = students[0];

        // Fetch Results
        // Join with courses and semesters to get names
        const query = `
            SELECT 
                r.mark, 
                r.grade, 
                c.code as course_code, 
                c.name as course_name, 
                c.credits,
                s.name as semester_name,
                ay.name as academic_year_name
            FROM results r
            JOIN courses c ON r.course_id = c.id
            JOIN semesters s ON r.semester_id = s.id
            JOIN academic_years ay ON s.academic_year_id = ay.id
            WHERE r.student_id = ? 
            AND ay.value = ? 
            AND s.value = ?
        `;

        const [results] = await pool.query(query, [studentId, academicYear, academicSemester]);

        // Calculate CWA (weighted average) - simplified for now
        let totalCredits = 0;
        let totalWeightedMarks = 0;
        let totalWeightedGradePoints = 0; // Assuming 4.0 scale or similar if needed, but KNUST uses CWA 0-100 usually

        results.forEach(r => {
            totalCredits += r.credits;
            totalWeightedMarks += (r.mark * r.credits);
        });

        const cwa = totalCredits > 0 ? (totalWeightedMarks / totalCredits).toFixed(2) : 0.00;

        res.json({
            success: true,
            student: {
                name: student.full_name,
                id: student.id,
                program: student.program,
                college: "College of Engineering", // hardcoded/inferred for now
                year: "2", // hardcoded/inferred - logic could be added based on admission year
                indexNo: "85" + student.id.substring(2), // Mocking Index No based on Student ID for consistency
                email: `${student.username}@st.knust.edu.gh`, // standard student email format
                option: "General", // Default option
            },
            results,
            summary: {
                creditsRegistered: totalCredits,
                creditsObtained: totalCredits, // Assuming all passed for now
                totalWeightedMarks: totalWeightedMarks,
                cwa: cwa,
                cumulativeCredits: totalCredits, // Mocking cumulative = particular semester for this demo
                cumulativeWeightedMarks: totalWeightedMarks,
                cumulativeCwa: cwa
            }
        });

    } catch (error) {
        console.error('Error fetching results:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

export default router;
