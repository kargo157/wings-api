---
description: Clean restart of both backend and frontend dev servers
---

// turbo-all

1. Clean up existing processes on standard ports (3000 and 5173)
```powershell
powershell -Command "Get-NetTCPConnection -LocalPort 3000, 5173 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }; Start-Sleep -Seconds 2"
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

4. Confirm servers are running
```bash
netstat -ano | findstr :3000 && netstat -ano | findstr :5173
```
Working directory: `c:\Users\karth\KarGo Apps\wings-api`
