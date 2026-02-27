---
description: Reset the wings-api database (force-reset → migrate → seed)
---

// turbo-all

1. Run force-reset to drop all tables
```
npm run db:force-reset
```
Working directory: `c:\Users\karth\KarGo Apps\wings-api`

2. Run migrations to recreate schema
```
npm run db:migrate
```
Working directory: `c:\Users\karth\KarGo Apps\wings-api`

3. Run seeders to populate initial data
```
npm run db:seed
```
Working directory: `c:\Users\karth\KarGo Apps\wings-api`
