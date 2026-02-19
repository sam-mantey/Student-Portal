
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
};

async function setupDatabase() {
    let connection;
    try {
        console.log('Connecting to database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected!');

        // 1. Create AcademicYears table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS academic_years (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(50) UNIQUE NOT NULL, -- e.g., "2023-2024"
                value VARCHAR(10) UNIQUE NOT NULL -- e.g., "2024"
            )
        `);
        console.log('Table `academic_years` ensured.');

        // 2. Create Semesters table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS semesters (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(50) NOT NULL, -- e.g., "First Semester"
                value VARCHAR(10) NOT NULL, -- e.g., "1"
                academic_year_id INT NOT NULL,
                FOREIGN KEY (academic_year_id) REFERENCES academic_years(id) ON DELETE CASCADE
            )
        `);
        console.log('Table `semesters` ensured.');

        // 3. Create Courses table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS courses (
                id INT AUTO_INCREMENT PRIMARY KEY,
                code VARCHAR(20) UNIQUE NOT NULL, -- e.g., "COE 157"
                name VARCHAR(100) NOT NULL,
                credits INT NOT NULL
            )
        `);
        console.log('Table `courses` ensured.');

        // 4. Create Results table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS results (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id VARCHAR(8) NOT NULL,
                course_id INT NOT NULL,
                semester_id INT NOT NULL,
                mark FLOAT NOT NULL,
                grade VARCHAR(2) NOT NULL,
                FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
                FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
                FOREIGN KEY (semester_id) REFERENCES semesters(id) ON DELETE CASCADE,
                UNIQUE KEY unique_result (student_id, course_id, semester_id)
            )
        `);
        console.log('Table `results` ensured.');

        console.log('Database setup completed successfully.');

    } catch (error) {
        console.error('Error setting up database:', error);
    } finally {
        if (connection) await connection.end();
    }
}

setupDatabase();
