#!/usr/bin/env node

/**
 * Clear PM2 logs to free up disk space on EC2
 * Removes rotated log files, keeping only the current logs
 */

const fs = require('fs');
const path = require('path');

const logsDir = path.resolve(__dirname, '../logs');

if (!fs.existsSync(logsDir)) {
  console.log('✓ No logs directory found. Nothing to clean.');
  process.exit(0);
}

try {
  const files = fs.readdirSync(logsDir);
  let clearedSize = 0;

  files.forEach((file) => {
    const filePath = path.join(logsDir, file);
    const stats = fs.statSync(filePath);

    // Remove rotated log files (e.g., pm2-out.log.1, pm2-error.log.2)
    if (file.match(/pm2-(out|error)\.log\.\d+$/)) {
      const fileSize = stats.size;
      fs.unlinkSync(filePath);
      clearedSize += fileSize;
      console.log(`✓ Removed: ${file} (${(fileSize / 1024 / 1024).toFixed(2)} MB)`);
    }
  });

  console.log(`\n✓ Cleanup complete. Freed ${(clearedSize / 1024 / 1024).toFixed(2)} MB of disk space`);
  process.exit(0);
} catch (error) {
  console.error('✗ Error clearing PM2 logs:', error.message);
  process.exit(1);
}
