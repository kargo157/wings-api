---
description: Clean restart of both backend and frontend dev servers
---

// turbo-all

1. Clean up existing processes on standard ports (3000 and 5173)
```powershell
powershell -Command "Get-Process | Where-Object { $_.MainWindowTitle -match 'node' -or $_.ProcessName -eq 'node' } | Stop-Process -Force -ErrorAction SilentlyContinue"
```

2. Start the Backend API Server
```bash
npm run dev
```
Working directory: `c:\Users\karth\KarGo Apps\wings-api`

3. Start the Frontend Application
```bash
npm run dev
```
Working directory: `c:\Users\karth\KarGo Apps\wings`
