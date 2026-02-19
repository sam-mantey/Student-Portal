
import { exec } from 'child_process';
import dotenv from 'dotenv';
dotenv.config();

const command = 'npx prisma db push --accept-data-loss';

console.log('Running migration...');
console.log(`DATABASE_URL is set: ${!!process.env.DATABASE_URL}`);
// console.log(`DATABASE_URL: ${process.env.DATABASE_URL}`); // careful with logging secrets

const child = exec(command, {
    env: { ...process.env, DATABASE_URL: "mysql://sam:prazhsnm@10.30.1.219:3306/knust_portal" }
}, (error, stdout, stderr) => {
    if (error) {
        console.error(`Error: ${error.message}`);
        return;
    }
    if (stderr) {
        console.error(`Stderr: ${stderr}`);
    }
    console.log(`Stdout: ${stdout}`);
});
