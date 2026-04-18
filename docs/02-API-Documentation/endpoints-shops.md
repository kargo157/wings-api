# Shops

Shop/customer management

## GET /api/shops

**Summary:** Get all shops

### Responses

- **200**: Successful response

---

## POST /api/shops

**Summary:** Create a new shop

### Request Body

```json
{}
```

### Responses

- **201**: Shop created successfully
- **400**: No description

---

## GET /api/shops/{id}

**Summary:** Get shop by ID

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: Successful response
- **404**: No description

---

## PUT /api/shops/{id}

**Summary:** Update shop

### Parameters

- **undefined** (optional) - No description

### Request Body

```json
{}
```

### Responses

- **200**: Shop updated successfully
- **404**: No description

---

## DELETE /api/shops/{id}

**Summary:** Delete shop

Soft delete a shop

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: Shop deleted successfully
- **404**: No description

---
