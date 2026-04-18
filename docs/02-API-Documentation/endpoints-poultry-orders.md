# Poultry Orders

Poultry farm order management with pricing and bird tracking

## GET /api/poultry-orders

**Summary:** Get all poultry orders

Retrieve all poultry orders with denormalized farm and vehicle data

### Responses

- **200**: Successful response

---

## POST /api/poultry-orders

**Summary:** Create a new poultry order

Create a new poultry order with auto-generated order code

### Request Body

```json
{}
```

### Responses

- **201**: Poultry order created successfully
- **400**: No description

---

## GET /api/poultry-orders/{id}

**Summary:** Get poultry order by ID

Retrieve a specific poultry order with denormalized farm and vehicle data

### Parameters

- **id** (required) - Poultry order ID

### Responses

- **200**: Successful response
- **404**: No description

---

## PUT /api/poultry-orders/{id}

**Summary:** Update poultry order

Update an existing poultry order

### Parameters

- **id** (required) - No description

### Request Body

```json
{}
```

### Responses

- **200**: Poultry order updated successfully
- **404**: No description

---

## DELETE /api/poultry-orders/{id}

**Summary:** Delete poultry order

Delete a poultry order

### Parameters

- **id** (required) - No description

### Responses

- **200**: Poultry order deleted successfully
- **404**: No description

---
