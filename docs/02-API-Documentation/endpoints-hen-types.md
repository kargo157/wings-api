# Hen Types

Hen breed catalog management

## GET /api/hen-types

**Summary:** Get all hen types

### Responses

- **200**: Successful response

---

## POST /api/hen-types

**Summary:** Create a new hen type

### Request Body

```json
{}
```

### Responses

- **201**: Hen type created successfully
- **400**: No description

---

## GET /api/hen-types/{id}

**Summary:** Get hen type by ID

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: Successful response
- **404**: No description

---

## PUT /api/hen-types/{id}

**Summary:** Update hen type

### Parameters

- **undefined** (optional) - No description

### Request Body

```json
{}
```

### Responses

- **200**: Hen type updated successfully
- **404**: No description

---

## DELETE /api/hen-types/{id}

**Summary:** Delete hen type

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: Hen type deleted successfully
- **404**: No description

---
