import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

/**
 * Logs login metadata to the database
 */
export async function logLoginMetadata(data) {
    const { attempted_id, attempted_username, ip_address, user_agent, status } = data;
    try {
        await pool.query(
            'INSERT INTO login_logs (attempted_id, attempted_username, ip_address, user_agent, status) VALUES (?, ?, ?, ?, ?)',
            [attempted_id, attempted_username, ip_address, user_agent, status]
        );
    } catch (error) {
        console.error('Error logging metadata:', error);
    }
}

/**
 * Finds a student by username and ID
 */
export async function findStudent(username, id) {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM students WHERE LOWER(username) = ? AND id = ?',
            [username.toLowerCase(), id]
        );
        return rows[0];
    } catch (error) {
        console.error('Error finding student:', error);
        throw error;
    }
}

export default pool;
