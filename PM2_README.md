# PM2 Setup & Management Guide

This project is configured to use PM2 for process management. Convenience scripts have been added to `package.json` for easier management.

## 1. Quick Start

Start the application in development mode:
```bash
npm run pm2:start
```

Start in production mode:
```bash
npm run pm2:start:prod
```

## 2. Common Commands

We have aliased common PM2 commands in `package.json`:

| Action | NPM Script | Equivalent PM2 Command |
|--------|------------|------------------------|
| **Start (Dev)** | `npm run pm2:start` | `pm2 start ecosystem.config.js` |
| **Start (Prod)** | `npm run pm2:start:prod` | `pm2 start ecosystem.config.js --env production` |
| **Stop** | `npm run pm2:stop` | `pm2 stop ecosystem.config.js` |
| **Restart** | `npm run pm2:restart` | `pm2 restart ecosystem.config.js` |
| **Delete** | `npm run pm2:delete` | `pm2 delete ecosystem.config.js` |
| **Monitor** | `npm run pm2:monit` | `pm2 monit` |
| **Logs** | `npm run pm2:logs` | `pm2 logs` |
| **Clear Logs** | `npm run pm2:logs:clear` | Removes rotated PM2 log files to free disk space |

### Direct PM2 Commands (Alternative)
You can still use PM2 directly if you prefer:
- List processes: `pm2 list`
- Save list for reboot: `pm2 save`

## 3. Configuration (`ecosystem.config.js`)

The configuration file handles:
- **Auto-restart**: Enabled by default.
- **Memory Limit**: Restarts if memory exceeds 1GB.
- **Log Management**: Logs are stored in `./logs/` with timestamps.
- **Log Rotation**: Files rotate at 50MB max size, keeping up to 5 rotated copies (250MB total).
- **Environment**: Separates development and production variables.

### Log Rotation
PM2 automatically rotates log files when they exceed 50MB (`max_size: '50M'`) and keeps up to 5 rotated files (`max_file: 5`). This prevents logs from consuming excessive disk space on EC2.

## 4. Startup on Reboot
To enable PM2 to start on system boot:

1. Run the startup command:
   ```bash
   pm2 startup
   ```
2. Copy/Paste the command provided by the output and run it.
3. Save the current process list:
   ```bash
   pm2 save
   ```

## 5. Zero Downtime Deployments
To reload the app without downtime (if running in cluster mode or multiple instances):
```bash
pm2 reload wings-api
```
*Note: Since we are running 1 instance, `restart` is standard. Increase instances in ecosystem.config.js for cluster mode.*

## 6. Clearing Old Log Files
To free up disk space on EC2, remove rotated PM2 log files:
```bash
npm run pm2:logs:clear
```

This script removes all rotated log files (e.g., `pm2-out.log.1`, `pm2-error.log.2`) while keeping current logs intact.

**Automatic Log Rotation:**
- Logs rotate automatically when they exceed 50MB
- Up to 5 rotated files are kept (total 250MB max)
- Schedule the cleanup script via cron on EC2 for periodic maintenance:
```bash
# Add to crontab to run weekly (every Sunday at 2 AM)
0 2 * * 0 cd /path/to/wings-api && npm run pm2:logs:clear
```

