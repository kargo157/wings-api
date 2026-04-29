const path = require('path');

module.exports = {
  apps: [{
    name: "wings-api",
    script: "./server.js",
    instances: 1,
    exec_mode: "fork",
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: "development",
      PORT: 3000,
      DB_FORCE_SYNC: "false"
    },
    env_production: {
      NODE_ENV: "production",
      PORT: 3000,
      DB_FORCE_SYNC: "false",
      DB_LOGGING: "false"
    },
    error_file: path.resolve(__dirname, 'logs', 'pm2-error.log'),
    out_file: path.resolve(__dirname, 'logs', 'pm2-out.log'),
    time: true,
    log_date_format: "YYYY-MM-DD HH:mm:ss",
    merge_logs: true,
    max_size: '50M',
    max_file: 5,
  }]
};
