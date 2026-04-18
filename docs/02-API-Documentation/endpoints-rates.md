# Rates



## GET /api/rates

**Summary:** Get all rates with details

### Responses

- **200**: Successful response

---

## POST /api/rates

**Summary:** Create a new rate with rate details

### Request Body

```json
{}
```

### Responses

- **201**: Rate created successfully
- **400**: No description
- **404**: No description

---

## GET /api/rates/{id}

**Summary:** Get rate by ID with details

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: Successful response
- **404**: No description

---

## PUT /api/rates/{id}

**Summary:** Update rate and rate details

### Parameters

- **undefined** (optional) - No description

### Request Body

```json
{}
```

### Responses

- **200**: Rate updated successfully
- **400**: No description
- **404**: No description

---

## DELETE /api/rates/{id}

**Summary:** Delete a rate (soft delete)

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: Rate deleted successfully
- **404**: No description

---
