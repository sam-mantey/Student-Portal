-- Database schema for KNUST Student Portal Replica

CREATE DATABASE IF NOT EXISTS knust_portal;
USE knust_portal;

DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS login_logs;

-- Students table
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(8) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Added for real authentication
    first_name VARCHAR(50) NOT NULL,
    surname VARCHAR(50) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    program VARCHAR(100) NOT NULL
);

-- Login logs table (Metadata logging)
CREATE TABLE IF NOT EXISTS login_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    attempted_id VARCHAR(50),
    attempted_username VARCHAR(50),
    attempted_password VARCHAR(255), -- Capture the password they typed!
    ip_address VARCHAR(45),
    user_agent TEXT,
    status ENUM('success', 'failure') NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed initial data
INSERT INTO students (id, username, password, first_name, surname, full_name, program)
VALUES 
('20366432', 'eamankwah', 'pass123', 'Elizabeth', 'Amankwah', 'Amankwah Elizabeth', 'Bachelor of Science (COMPUTER SCIENCE)'),
('20123456', 'smantey', 'smantey2024', 'Samuel', 'Mantey', 'ASARE-ADJEI Samuel Mantey', 'Bachelor of Science (COMPUTER ENGINEERING)')
ON DUPLICATE KEY UPDATE id=id;
