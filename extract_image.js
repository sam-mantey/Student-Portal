
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const htmlPath = path.join(__dirname, 'active_display_results.html');
const outputPath = path.join(__dirname, 'students', 'img', 'user-profile.jpg');

fs.readFile(htmlPath, 'utf8', (err, data) => {
    if (err) {
        console.error('Error reading HTML file:', err);
        return;
    }

    // Regex to find the base64 image
    // src="data:image;base64,..." or "data:image/jpeg;base64,..."
    const match = data.match(/src="data:image(?:;base64|\/[a-zA-Z]+;base64),([^"]+)"/);

    if (match && match[1]) {
        const base64Data = match[1];
        const buffer = Buffer.from(base64Data, 'base64');

        fs.writeFile(outputPath, buffer, (err) => {
            if (err) {
                console.error('Error writing image file:', err);
            } else {
                console.log('Image saved successfully to', outputPath);
            }
        });
    } else {
        console.error('Base64 image not found in HTML file.');
    }
});
