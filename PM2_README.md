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

### Direct PM2 Commands (Alternative)
You can still use PM2 directly if you prefer:
- List processes: `pm2 list`
- Save list for reboot: `pm2 save`

## 3. Configuration (`ecosystem.config.js`)

The configuration file handles:
- **Auto-restart**: Enabled by default.
- **Memory Limit**: Restarts if memory exceeds 1GB.
- **Log Management**: Logs are stored in `./logs/` with timestamps.
- **Environment**: Separates development and production variables.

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

## 6. Log Rotation
`pm2-logrotate` is installed to prevent logs from growing indefinitely.
Default settings:
- Max size: 10M
- Retain: 30 files
