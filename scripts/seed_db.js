
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
};

async function seedDatabase() {
    let connection;
    try {
        console.log('Connecting to database for seeding...');
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected successfully.');

        // 1. Seed Academic Years (5 Years)
        const academicYears = [
            { name: '2024-2025', value: '2025' },
            { name: '2023-2024', value: '2024' },
            { name: '2022-2023', value: '2023' },
            { name: '2021-2022', value: '2022' },
            { name: '2020-2021', value: '2021' }
        ];

        for (const ay of academicYears) {
            await connection.execute(
                'INSERT INTO academic_years (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE id=id',
                [ay.name, ay.value]
            );
        }
        console.log('Academic Years seeded.');

        // Get AY IDs
        const [ayRows] = await connection.execute('SELECT id, value FROM academic_years');
        const ayMap = {};
        ayRows.forEach(row => ayMap[row.value] = row.id);

        // 2. Seed Semesters for ALL Years
        const semesterDefinitions = [
            { name: 'First Semester', value: '1' },
            { name: 'Second Semester', value: '2' }
        ];

        for (const ayVal in ayMap) {
            for (const sem of semesterDefinitions) {
                const [exists] = await connection.execute(
                    'SELECT id FROM semesters WHERE value = ? AND academic_year_id = ?',
                    [sem.value, ayMap[ayVal]]
                );

                if (exists.length === 0) {
                    await connection.execute(
                        'INSERT INTO semesters (name, value, academic_year_id) VALUES (?, ?, ?)',
                        [sem.name, sem.value, ayMap[ayVal]]
                    );
                }
            }
        }
        console.log('Semesters seeded.');

        // Get Semester IDs
        const [semRows] = await connection.execute('SELECT id, value, academic_year_id FROM semesters');
        // Helper: getSemId(ayValue, semValue)
        const getSemId = (ayVal, semVal) => {
            const ayId = ayMap[ayVal];
            return semRows.find(s => s.value === semVal && s.academic_year_id === ayId)?.id;
        };

        // 3. Seed Courses (Expanded to 7-8 per semester, max 21 credits)
        const courses = [
            // Year 1 Sem 1
            { code: 'MATH 151', name: 'Calculus I', credits: 3 },
            { code: 'COE 153', name: 'Programming in C', credits: 3 },
            { code: 'COE 151', name: 'Applied Electricity', credits: 3 },
            { code: 'CENG 151', name: 'Basic Electronics', credits: 3 },
            { code: 'ENGL 157', name: 'Communication Skills I', credits: 2 },
            { code: 'ME 159', name: 'Technical Drawing', credits: 2 },
            { code: 'CENG 153', name: 'Introduction to Engineering', credits: 1 },
            { code: 'CSM 157', name: 'Library Skills', credits: 1 }, // Total: 18

            // Year 1 Sem 2
            { code: 'MATH 152', name: 'Calculus II', credits: 3 },
            { code: 'COE 158', name: 'Intro. to Comp. Engineering', credits: 2 },
            { code: 'COE 154', name: 'Digital Electronics', credits: 3 },
            { code: 'SAFE 102', name: 'Safety Engineering', credits: 2 },
            { code: 'PHY 152', name: 'Applied Physics', credits: 3 },
            { code: 'ENGL 158', name: 'Communication Skills II', credits: 2 },
            { code: 'CENG 152', name: 'Basic Mechanics', credits: 3 },
            { code: 'CSM 166', name: 'Science and Tech in Society', credits: 2 }, // Total: 20

            // Year 2 Sem 1
            { code: 'MATH 251', name: 'Differential Equations', credits: 3 },
            { code: 'COE 251', name: 'Object Oriented Programming', credits: 3 },
            { code: 'COE 253', name: 'Data Structures and Algorithms', credits: 3 },
            { code: 'COE 257', name: 'Digital Lab II', credits: 2 },
            { code: 'COE 269', name: 'Computer Graphics', credits: 2 },
            { code: 'EE 261', name: 'Electromechanical Devices', credits: 3 },
            { code: 'MATH 253', name: 'Numerical Analysis', credits: 3 },
            { code: 'CENG 297', name: 'Engineering Field Trip', credits: 1 }, // Total: 20

            // Year 2 Sem 2
            { code: 'MATH 252', name: 'Linear Algebra', credits: 3 },
            { code: 'COE 252', name: 'Computer Architecture', credits: 3 },
            { code: 'COE 254', name: 'Software Engineering', credits: 3 },
            { code: 'CENG 291', name: 'Engineering in Society', credits: 1 },
            { code: 'COE 285', name: 'Linear Electronic Circuits', credits: 3 },
            { code: 'EE 262', name: 'Electrical Measurements', credits: 2 },
            { code: 'MATH 254', name: 'Discrete Mathematics', credits: 3 },
            { code: 'COE 258', name: 'Visual Basic Programming', credits: 2 }, // Total: 20

            // Year 3 Sem 1
            { code: 'COE 351', name: 'Operating Systems', credits: 3 },
            { code: 'COE 353', name: 'Database Systems', credits: 3 },
            { code: 'COE 357', name: 'Microprocessors', credits: 3 },
            { code: 'MATH 351', name: 'Statistics', credits: 3 },
            { code: 'TE 351', name: 'Signals and Systems', credits: 3 },
            { code: 'COE 369', name: 'Advance Computer Architecture', credits: 3 },
            { code: 'ECON 351', name: 'Economics for Engineers', credits: 2 }, // Total: 20

            // Year 3 Sem 2
            { code: 'COE 352', name: 'Computer Networks', credits: 3 },
            { code: 'COE 354', name: 'Embedded Systems', credits: 3 },
            { code: 'COE 358', name: 'Artificial Intelligence', credits: 3 },
            { code: 'GE 352', name: 'Innovation and Entrepreneurship', credits: 2 },
            { code: 'COE 368', name: 'VHDL Design', credits: 3 },
            { code: 'COE 382', name: 'Web Engineering', credits: 3 },
            { code: 'LAW 152', name: 'Law for Engineers', credits: 2 }, // Total: 19

            // Year 4 Sem 1
            { code: 'COE 451', name: 'Distributed Systems', credits: 3 },
            { code: 'COE 453', name: 'Computer Security', credits: 3 },
            { code: 'COE 457', name: 'Project Phase I', credits: 2 },
            { code: 'LAW 451', name: 'Law of Contract', credits: 2 },
            { code: 'COE 469', name: 'Real Time Systems', credits: 3 },
            { code: 'COE 471', name: 'Mobile Computing', credits: 3 },
            { code: 'MGT 471', name: 'Project Management', credits: 3 },
            { code: 'CENG 451', name: 'Professional Ethics', credits: 1 }, // Total: 20

            // Year 4 Sem 2
            { code: 'COE 452', name: 'Project Phase II', credits: 4 },
            { code: 'COE 458', name: 'Cloud Computing', credits: 3 },
            { code: 'MGT 452', name: 'Management', credits: 2 },
            { code: 'COE 482', name: 'Machine Learning', credits: 3 },
            { code: 'COE 466', name: 'Internet of Things', credits: 3 },
            { code: 'CENG 452', name: 'Industrial Practice', credits: 1 }, // Total: 16

            // Year 5 Sem 1 (2024-2025)
            { code: 'COE 551', name: 'Advanced AI', credits: 3 },
            { code: 'COE 553', name: 'Cyber Warfare', credits: 3 },
            { code: 'COE 557', name: 'Thesis Phase I', credits: 3 },
            { code: 'COE 569', name: 'Quantum Computing', credits: 3 },

            // Year 5 Sem 2 (2024-2025)
            { code: 'COE 552', name: 'Thesis Phase II', credits: 6 },
            { code: 'COE 558', name: 'Blockchain Technology', credits: 3 },
            { code: 'COE 582', name: 'Big Data Analytics', credits: 3 },
        ];

        for (const c of courses) {
            await connection.execute(
                'INSERT INTO courses (code, name, credits) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), credits=VALUES(credits)',
                [c.code, c.name, c.credits]
            );
        }
        console.log('Courses seeded.');

        // Get Course IDs
        const [courseRows] = await connection.execute('SELECT id, code FROM courses');
        const courseMap = {};
        courseRows.forEach(row => courseMap[row.code] = row.id);

        // 4. Seed Results
        const studentId = '20123456';

        const resultsData = [
            // Y1 S1 (2020-2021)
            {
                ay: '2021', sem: '1', results: [
                    { code: 'MATH 151', mark: 85, grade: 'A' },
                    { code: 'COE 153', mark: 78, grade: 'A' },
                    { code: 'COE 151', mark: 72, grade: 'B' },
                    { code: 'CENG 151', mark: 81, grade: 'A' },
                    { code: 'ENGL 157', mark: 68, grade: 'B' },
                    { code: 'ME 159', mark: 75, grade: 'A' },
                    { code: 'CENG 153', mark: 88, grade: 'A' },
                    { code: 'CSM 157', mark: 90, grade: 'A' }
                ]
            },
            // Y1 S2 (2020-2021)
            {
                ay: '2021', sem: '2', results: [
                    { code: 'MATH 152', mark: 75, grade: 'A' },
                    { code: 'COE 158', mark: 88, grade: 'A' },
                    { code: 'COE 154', mark: 91, grade: 'A' },
                    { code: 'SAFE 102', mark: 80, grade: 'A' },
                    { code: 'PHY 152', mark: 71, grade: 'B' },
                    { code: 'ENGL 158', mark: 65, grade: 'C' },
                    { code: 'CENG 152', mark: 78, grade: 'A' },
                    { code: 'CSM 166', mark: 82, grade: 'A' }
                ]
            },
            // Y2 S1 (2021-2022)
            {
                ay: '2022', sem: '1', results: [
                    { code: 'MATH 251', mark: 65, grade: 'C' },
                    { code: 'COE 251', mark: 92, grade: 'A' },
                    { code: 'COE 253', mark: 76, grade: 'A' },
                    { code: 'COE 257', mark: 85, grade: 'A' },
                    { code: 'COE 269', mark: 71, grade: 'B' },
                    { code: 'EE 261', mark: 68, grade: 'B' },
                    { code: 'MATH 253', mark: 74, grade: 'B' },
                    { code: 'CENG 297', mark: 89, grade: 'A' }
                ]
            },
            // Y2 S2 (2021-2022)
            {
                ay: '2022', sem: '2', results: [
                    { code: 'MATH 252', mark: 70, grade: 'B' },
                    { code: 'COE 252', mark: 74, grade: 'B' },
                    { code: 'COE 254', mark: 82, grade: 'A' },
                    { code: 'CENG 291', mark: 88, grade: 'A' },
                    { code: 'COE 285', mark: 60, grade: 'C' },
                    { code: 'EE 262', mark: 77, grade: 'A' },
                    { code: 'MATH 254', mark: 69, grade: 'B' },
                    { code: 'COE 258', mark: 81, grade: 'A' }
                ]
            },
            // Y3 S1 (2022-2023)
            {
                ay: '2023', sem: '1', results: [
                    { code: 'COE 351', mark: 89, grade: 'A' },
                    { code: 'COE 353', mark: 78, grade: 'A' },
                    { code: 'COE 357', mark: 94, grade: 'A' },
                    { code: 'MATH 351', mark: 72, grade: 'B' },
                    { code: 'TE 351', mark: 68, grade: 'B' },
                    { code: 'COE 369', mark: 85, grade: 'A' },
                    { code: 'ECON 351', mark: 76, grade: 'A' }
                ]
            },
            // Y3 S2 (2022-2023)
            {
                ay: '2023', sem: '2', results: [
                    { code: 'COE 352', mark: 75, grade: 'A' },
                    { code: 'COE 354', mark: 79, grade: 'A' },
                    { code: 'COE 358', mark: 83, grade: 'A' },
                    { code: 'GE 352', mark: 71, grade: 'B' },
                    { code: 'COE 368', mark: 88, grade: 'A' },
                    { code: 'COE 382', mark: 91, grade: 'A' },
                    { code: 'LAW 152', mark: 77, grade: 'A' }
                ]
            },
            // Y4 S1 (2023-2024)
            {
                ay: '2024', sem: '1', results: [
                    { code: 'COE 451', mark: 90, grade: 'A' },
                    { code: 'COE 453', mark: 85, grade: 'A' },
                    { code: 'COE 457', mark: 88, grade: 'A' },
                    { code: 'LAW 451', mark: 76, grade: 'B' },
                    { code: 'COE 469', mark: 82, grade: 'A' },
                    { code: 'COE 471', mark: 79, grade: 'A' },
                    { code: 'MGT 471', mark: 74, grade: 'B' },
                    { code: 'CENG 451', mark: 92, grade: 'A' }
                ]
            },
            // Y4 S2 (2023-2024) - Final Semester
            {
                ay: '2024', sem: '2', results: [
                    { code: 'COE 452', mark: 92, grade: 'A' },
                    { code: 'COE 458', mark: 84, grade: 'A' },
                    { code: 'MGT 452', mark: 78, grade: 'A' },
                    { code: 'COE 482', mark: 86, grade: 'A' },
                    { code: 'COE 466', mark: 80, grade: 'A' },
                    { code: 'CENG 452', mark: 95, grade: 'A' }
                ]
            },
            // Y5 S1 (2024-2025)
            {
                ay: '2025', sem: '1', results: [
                    { code: 'COE 551', mark: 88, grade: 'A' },
                    { code: 'COE 553', mark: 85, grade: 'A' },
                    { code: 'COE 557', mark: 90, grade: 'A' },
                    { code: 'COE 569', mark: 82, grade: 'A' }
                ]
            },
            // Y5 S2 (2024-2025)
            {
                ay: '2025', sem: '2', results: [
                    { code: 'COE 552', mark: 92, grade: 'A' },
                    { code: 'COE 558', mark: 89, grade: 'A' },
                    { code: 'COE 582', mark: 85, grade: 'A' }
                ]
            }
        ];

        for (const record of resultsData) {
            const semId = getSemId(record.ay, record.sem);
            if (!semId) {
                console.warn(`Semester Id not found for Year ${record.ay} Sem ${record.sem}`);
                continue;
            }

            for (const r of record.results) {
                const cId = courseMap[r.code];
                if (cId) {
                    await connection.execute(
                        `INSERT INTO results (student_id, course_id, semester_id, mark, grade) 
                         VALUES (?, ?, ?, ?, ?) 
                         ON DUPLICATE KEY UPDATE mark=VALUES(mark), grade=VALUES(grade)`,
                        [studentId, cId, semId, r.mark, r.grade]
                    );
                } else {
                    console.warn(`Course code ${r.code} not found in map.`);
                }
            }
        }
        console.log('Comprehensive results seeded.');

    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        if (connection) await connection.end();
    }
}

seedDatabase();
