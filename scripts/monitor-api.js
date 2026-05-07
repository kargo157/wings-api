#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const chalk = require('chalk');

const logsDir = path.join(__dirname, '..', 'logs');
const combinedLog = path.join(logsDir, 'combined.log');

console.clear();
console.log(chalk.cyan.bold('🚀 WINGS API Monitor'));
console.log(chalk.cyan('━'.repeat(60)));
console.log('');
console.log(chalk.yellow('Monitoring:'), combinedLog);
console.log(chalk.yellow('Press Ctrl+C to exit'));
console.log('');
console.log(chalk.cyan('━'.repeat(60)));
console.log('');

if (!fs.existsSync(combinedLog)) {
    console.log(chalk.red('❌ Log file not found. Start the API server first:'));
    console.log(chalk.gray('   npm run dev'));
    process.exit(1);
}

// Color code status
const colorizeStatus = (line) => {
    if (line.includes('[500]') || line.includes('error')) {
        return chalk.red(line);
    } else if (line.includes('[4')) {
        return chalk.yellow(line);
    } else if (line.includes('[2')) {
        return chalk.green(line);
    } else if (line.includes('[3')) {
        return chalk.cyan(line);
    }
    return line;
};

// Color code log level
const colorizeLevel = (line) => {
    if (line.includes('"error"')) {
        return line.replace(/"error"/, chalk.red.bold('"ERROR"'));
    } else if (line.includes('"warn"')) {
        return line.replace(/"warn"/, chalk.yellow.bold('"WARN"'));
    } else if (line.includes('"info"')) {
        return line.replace(/"info"/, chalk.cyan.bold('"INFO"'));
    }
    return line;
};

// Watch for new lines
const rl = readline.createInterface({
    input: fs.createReadStream(combinedLog, { start: fs.statSync(combinedLog).size }),
    crlfDelay: Infinity
});

let lineCount = 0;

rl.on('line', (line) => {
    if (line.trim()) {
        lineCount++;
        let formatted = colorizeStatus(line);
        formatted = colorizeLevel(formatted);

        // Extract key info and highlight
        if (formatted.includes('GET') || formatted.includes('POST') || formatted.includes('PUT') || formatted.includes('DELETE') || formatted.includes('PATCH')) {
            console.log(formatted);
        }
    }
});

// Tail existing logs
const watcher = fs.watchFile(combinedLog, () => {
    // File changed, readline will pick it up
});

process.on('SIGINT', () => {
    console.log('');
    console.log(chalk.cyan('━'.repeat(60)));
    console.log(chalk.green(`✓ Monitored ${lineCount} API calls`));
    console.log(chalk.cyan('━'.repeat(60)));
    watcher.close();
    process.exit(0);
});
