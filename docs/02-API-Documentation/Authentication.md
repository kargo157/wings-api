# Authentication

## Overview

The WINGS API uses **Bearer Token (JWT)** authentication. All protected endpoints require a valid JWT token in the Authorization header.

## Token Format

```
Authorization: Bearer <jwt_token>
```

## Authentication Flow

1. User logs in with credentials
2. Server validates credentials
3. Server generates JWT token
4. Client stores token (localStorage/sessionStorage)
5. Client includes token in all subsequent API requests
6. Server verifies token before processing request

## JWT Token Structure

```json
{
  "userId": "123",
  "role": "manager",
  "iat": 1618456789,
  "exp": 1618543189
}
```

- **userId** — User database ID
- **role** — User role (admin, manager, driver)
- **iat** — Issued at timestamp
- **exp** — Expiration timestamp (24 hours from issue)

## Example Request

```bash
curl -X GET http://localhost:3000/api/orders \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Protected Endpoints

Most endpoints require authentication:

- ✅ GET /api/orders (requires auth)
- ✅ POST /api/orders (requires auth)
- ✅ GET /api/deliveries (requires auth)
- ❌ POST /api/auth/login (no auth needed)

Check each endpoint in [[API-Overview]] for auth requirements.

## Token Expiration

- **Validity:** 24 hours from issue time
- **Expired response:** 401 Unauthorized
- **Action:** User must login again to get new token

## Error Responses

### Missing Token

```json
{
  "status": 401,
  "message": "No token provided",
  "error": "Unauthorized"
}
```

### Invalid Token

```json
{
  "status": 401,
  "message": "Invalid token",
  "error": "Unauthorized"
}
```

### Expired Token

```json
{
  "status": 401,
  "message": "Token expired",
  "error": "Unauthorized"
}
```

## Frontend Integration

### Store Token After Login

```javascript
const response = await axios.post('/api/auth/login', {
  username: 'user@example.com',
  password: 'password123'
});

localStorage.setItem('authToken', response.data.token);
```

### Send Token With Requests

```javascript
const token = localStorage.getItem('authToken');

axios.get('/api/orders', {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

### Handle Expired Token

```javascript
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

## Security Best Practices

1. **Store securely** — Never store in plain localStorage if possible
2. **Use HTTPS only** — Always transmit tokens over HTTPS
3. **Short expiration** — 24 hours is reasonable
4. **Validate server-side** — Always verify token on backend
5. **Refresh strategy** — Implement token refresh before expiry
6. **Revoke on logout** — Blacklist token when user logs out

---

See [[Error-Codes]] for all authentication error codes.
