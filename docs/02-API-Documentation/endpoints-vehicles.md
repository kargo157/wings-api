# Vehicles

Fleet management operations

## GET /api/vehicles

**Summary:** Get all vehicles

Retrieve a list of all vehicles

### Responses

- **200**: Successful response

---

## POST /api/vehicles

**Summary:** Create a new vehicle

Add a new vehicle to the fleet

### Request Body

```json
{}
```

### Responses

- **201**: Vehicle created successfully
- **400**: No description

---

## GET /api/vehicles/{id}

**Summary:** Get vehicle by ID

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: Successful response
- **404**: No description

---

## PUT /api/vehicles/{id}

**Summary:** Update vehicle

### Parameters

- **undefined** (optional) - No description

### Request Body

```json
{}
```

### Responses

- **200**: Vehicle updated successfully
- **404**: No description

---

## DELETE /api/vehicles/{id}

**Summary:** Delete vehicle

Soft delete a vehicle

### Parameters

- **undefined** (optional) - No description

### Responses

- **200**: Vehicle deleted successfully
- **404**: No description

---
