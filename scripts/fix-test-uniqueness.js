const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            if (file.endsWith('.test.js')) {
                results.push(file);
            }
        }
    });
    return results;
}

const testFiles = walk('./tests');
const replacement = 'Date.now() + Math.random().toString(36).substring(2, 7)';

testFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    if (content.includes('Date.now()') && !content.includes('.toString(36)')) {
        console.log(`Updating ${file}...`);
        // Use a regex that avoids double-replacing
        content = content.replace(/Date\.now\(\)/g, replacement);
        fs.writeFileSync(file, content);
    }
});
