# API Error Codes

## HTTP Status Codes

| Code | Meaning | When it Occurs |
|------|---------|---|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created successfully |
| 204 | No Content | Successful but no response body |
| 400 | Bad Request | Invalid input or malformed request |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Authenticated but not authorized |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Resource already exists (duplicate) |
| 422 | Unprocessable | Validation failed |
| 500 | Server Error | Unexpected server error |
| 503 | Service Unavailable | Database or service down |

## Error Response Format

All errors return this format:

```json
{
  "success": false,
  "status": 400,
  "error": "ValidationError",
  "message": "Validation failed",
  "details": [
    {
      "field": "shopCode",
      "message": "shopCode is required"
    }
  ]
}
```

## Common Error Codes

### Validation Errors (400)

```javascript
// Missing required field
{
  "status": 400,
  "error": "ValidationError",
  "message": "shopCode is required"
}

// Invalid format
{
  "status": 400,
  "error": "ValidationError",
  "message": "email must be a valid email address"
}

// Invalid enum value
{
  "status": 400,
  "error": "ValidationError",
  "message": "status must be one of: Pending, Completed, Cancelled"
}
```

### Authentication Errors (401)

```javascript
// No token
{
  "status": 401,
  "error": "Unauthorized",
  "message": "No token provided"
}

// Invalid token
{
  "status": 401,
  "error": "Unauthorized",
  "message": "Invalid token"
}

// Expired token
{
  "status": 401,
  "error": "Unauthorized",
  "message": "Token expired"
}
```

### Authorization Errors (403)

```javascript
// Insufficient permissions
{
  "status": 403,
  "error": "Forbidden",
  "message": "You do not have permission to delete orders"
}
```

### Not Found Errors (404)

```javascript
// Resource not found
{
  "status": 404,
  "error": "NotFound",
  "message": "Order with id 123 not found"
}

// Shop not found
{
  "status": 404,
  "error": "NotFound",
  "message": "Shop code 'SH001' not found"
}
```

### Conflict Errors (409)

```javascript
// Duplicate order code
{
  "status": 409,
  "error": "Conflict",
  "message": "Order code 'ORD001' already exists"
}
```

### Server Errors (500)

```javascript
// Database error
{
  "status": 500,
  "error": "ServerError",
  "message": "Database connection failed"
}

// Unexpected error
{
  "status": 500,
  "error": "ServerError",
  "message": "An unexpected error occurred"
}
```

## Error Handling by Endpoint

### POST /api/orders

| Scenario | Status | Error |
|----------|--------|-------|
| Missing shopCode | 400 | ValidationError |
| Invalid shopCode | 404 | NotFound |
| Duplicate order | 409 | Conflict |
| DB error | 500 | ServerError |

### GET /api/orders

| Scenario | Status | Error |
|----------|--------|-------|
| No token | 401 | Unauthorized |
| Invalid token | 401 | Unauthorized |
| DB error | 500 | ServerError |

### PATCH /api/orders/:id

| Scenario | Status | Error |
|----------|--------|-------|
| Order not found | 404 | NotFound |
| Invalid status | 400 | ValidationError |
| Not authorized | 403 | Forbidden |

## Custom Error Codes

Some endpoints may return custom error codes:

```javascript
// Rate not found for date
{
  "status": 404,
  "error": "RateNotFound",
  "message": "No rate set for 2024-04-18"
}

// Transaction failed
{
  "status": 409,
  "error": "TransactionFailed",
  "message": "Failed to process payment"
}
```

## Handling Errors in Client

```javascript
try {
  const response = await axios.post('/api/orders', {...});
  console.log('Success:', response.data);
} catch (error) {
  if (error.response?.status === 401) {
    // Handle unauthorized
    redirectToLogin();
  } else if (error.response?.status === 400) {
    // Show validation errors
    displayValidationErrors(error.response.data.details);
  } else if (error.response?.status === 500) {
    // Show generic error
    showErrorToast('Server error, please try again');
  }
}
```

---

See [[API-Overview]] for endpoint-specific errors.
