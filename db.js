import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

console.log('DB Config:', { ...dbConfig, password: '***' });

const pool = mysql.createPool(dbConfig);

/**
 * Logs login metadata to the database
 */
export async function logLoginMetadata(data) {
    const { attempted_id, attempted_username, attempted_password, ip_address, user_agent, status } = data;
    try {
        await pool.query(
            'INSERT INTO login_logs (attempted_id, attempted_username, attempted_password, ip_address, user_agent, status) VALUES (?, ?, ?, ?, ?, ?)',
            [attempted_id, attempted_username, attempted_password, ip_address, user_agent, status]
        );
    } catch (error) {
        console.error('Error logging metadata:', error);
    }
}

/**
 * Finds a student by username, ID, and password
 */
export async function findStudent(username, id, password) {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM students WHERE LOWER(username) = ? AND id = ? AND password = ?',
            [username.toLowerCase(), id, password]
        );
        return rows[0];
    } catch (error) {
        console.error('Error finding student:', error);
        throw error;
    }
}

export default pool;
