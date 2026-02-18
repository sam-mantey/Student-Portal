import fs from 'fs';
import path from 'path';

const referenceDir = './reference-pages';
const outputDir = './students/Home';

// Get all HTML files from reference-pages
const files = fs.readdirSync(referenceDir).filter(f => f.endsWith('.html'));

console.log(`Processing ${files.length} files...`);

files.forEach(file => {
    const filePath = path.join(referenceDir, file);
    let content = fs.readFileSync(filePath, 'utf8');

    // Remove authentication redirects and checks
    // Common patterns that redirect to login
    content = content.replace(/window\.location\.href\s*=\s*['"]\/students\/Account\/Login['"]/gi, '// Redirect removed');
    content = content.replace(/window\.location\s*=\s*['"]\/students\/Account\/Login['"]/gi, '// Redirect removed');
    content = content.replace(/location\.href\s*=\s*['"]\/students\/Account\/Login['"]/gi, '// Redirect removed');

    // Remove form submission to logout
    content = content.replace(/<form[^>]*id="logoutForm"[^>]*>[\s\S]*?<\/form>/gi, '');

    // Add auth.js import and authentication check at the top of any inline scripts
    const authCheck = `
    <script type="module">
        import { getCurrentUser } from '/auth.js';
        
        // Check if user is logged in
        const user = getCurrentUser();
        if (!user) {
            window.location.href = '/';
        }
    </script>
    `;

    // Insert auth check before closing </head>
    content = content.replace(/<\/head>/i, `${authCheck}</head>`);

    // Write to output directory
    const outputPath = path.join(outputDir, file);
    fs.writeFileSync(outputPath, content, 'utf8');

    console.log(`✓ Processed: ${file}`);
});

console.log('\n✅ All files processed successfully!');
