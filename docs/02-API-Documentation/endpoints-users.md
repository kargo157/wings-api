# Users

User management operations

## GET /api/users

**Summary:** Get all users

Retrieve a list of all users

### Responses

- **200**: Successful response

---

## POST /api/users

**Summary:** Create a new user

Create a new user with provided details

### Request Body

```json
{}
```

### Responses

- **201**: User created successfully
- **400**: No description

---

## GET /api/users/{id}

**Summary:** Get user by ID

Retrieve a specific user by their ID

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: Successful response
- **404**: No description

---

## PUT /api/users/{id}

**Summary:** Update user

Update an existing user's information

### Parameters

- **undefined** (optional) - No description

### Request Body

```json
{}
```

### Responses

- **200**: User updated successfully
- **400**: No description
- **404**: No description

---

## DELETE /api/users/{id}

**Summary:** Delete user

Soft delete a user (paranoid mode)

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: User deleted successfully
- **404**: No description

---
