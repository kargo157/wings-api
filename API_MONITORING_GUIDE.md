# 🚀 WINGS API Monitoring Guide

Real-time API call monitoring with status codes and error tracking.

## Quick Start

### Monitor All API Calls
```bash
npm run dev        # In terminal 1 (start API server)
npm run monitor:api # In terminal 2 (watch logs with colors)
```

## Available Monitoring Commands

### 1. Monitor All API Calls (Recommended)
```bash
npm run monitor:api
```
**Shows:**
- ✅ All HTTP methods (GET, POST, PUT, DELETE, PATCH)
- 🟢 [2xx] Success responses (green)
- 🔵 [3xx] Redirects (cyan)
- 🟡 [4xx] Client errors (yellow)
- 🔴 [5xx] Server errors (red)
- ⏱️ Response duration (ms)

**Example Output:**
```
GET /api/shops - 200 OK - 45ms
POST /api/orders - 201 Created - 123ms
GET /api/users/999 - 404 Not Found - 12ms
DELETE /api/vehicles/1 - 500 Internal Server Error - 234ms
```

### 2. Monitor Errors Only
```bash
npm run monitor:errors
```
**Shows:**
- Only ERROR and WARNING level logs
- Useful for debugging issues
- Filters out success logs

**Example Output:**
```
[2026-05-07 12:34:56] ERROR: Validation failed
[2026-05-07 12:34:57] WARN: Rate limit approaching
[2026-05-07 12:34:58] ERROR: Database connection timeout
```

### 3. Monitor HTTP Status Codes
```bash
npm run monitor:status
```
**Shows:**
- Only lines with HTTP status codes [2xx], [3xx], [4xx], [5xx]
- Good for performance tracking
- Filters out other logs

**Example Output:**
```
[200] GET /api/shops
[201] POST /api/orders
[400] POST /api/users - Invalid input
[404] GET /api/vehicles/999
[500] DELETE /api/collections/1 - Database error
```

## Understanding Response Status Codes

| Code | Meaning | Color | Action |
|------|---------|-------|--------|
| 2xx | Success | 🟢 Green | Everything OK |
| 3xx | Redirect | 🔵 Cyan | Request redirected |
| 4xx | Client Error | 🟡 Yellow | Check request data |
| 5xx | Server Error | 🔴 Red | Check server logs |

## Common Status Codes

```
200 OK              - Successful request
201 Created         - Resource created successfully
204 No Content      - Success, no data to return
304 Not Modified    - Cached response is still valid
400 Bad Request     - Invalid input/parameters
401 Unauthorized    - Authentication required
403 Forbidden       - Permission denied
404 Not Found       - Resource doesn't exist
409 Conflict        - Duplicate unique field
422 Unprocessable   - Validation error
429 Too Many        - Rate limit exceeded
500 Server Error    - Internal server error
502 Bad Gateway     - Upstream service error
503 Unavailable     - Service temporarily down
```

## Monitoring Setup Details

### Files Added
- `middleware/apiMonitor.js` - Response monitoring middleware
- `scripts/monitor-api.sh` - Bash script for live log tailing with colors
- `scripts/monitor-api.js` - Alternative Node.js monitor (needs chalk)

### Log Location
Logs are stored in: `logs/combined.log`

### Middleware Integration
The `apiMonitor` middleware automatically:
1. Tracks every HTTP request/response
2. Measures response duration (ms)
3. Logs status codes with color coding
4. Captures client IP address
5. Logs errors at different levels (error, warn, info)

## Troubleshooting

### "Log file not found" Error
```bash
npm run dev    # Make sure API server is running
```

### Monitor Not Showing New Logs
```bash
# Kill the monitor
Ctrl + C

# Restart it
npm run monitor:api
```

### Want Custom Log Format?
Edit `logs/combined.log` viewing using:
```bash
# View last 50 lines
tail -n 50 logs/combined.log

# Follow live (raw)
tail -f logs/combined.log

# Filter by endpoint
tail -f logs/combined.log | grep /api/shops

# Filter by status
tail -f logs/combined.log | grep "\[500\]"
```

## Production Monitoring

For production, logs are also managed by PM2:
```bash
npm run pm2:logs          # View PM2 logs
npm run pm2:monit         # See realtime metrics
```

## Performance Tips

When monitoring, watch for:
- 🔴 **500+ errors** - Critical issues to fix immediately
- 🟡 **Slow responses** (duration > 1000ms) - Performance bottlenecks
- 📊 **Pattern of 4xx errors** - API usage issues or bad clients
- 🔄 **Rate limits (429)** - Need to increase rate limit or check for spam

---

**Happy monitoring! 🎉**
