# Collections

Payment collection tracking per shop order

## GET /api/collections

**Summary:** Get all collections

All shop orders with their collection summary (totalAmount, totalCollected, pendingAmount, collectionStatus) and individual collection records

### Responses

- **200**: Successful response

---

## POST /api/collections

**Summary:** Record a new collection payment

Create a collection record for a shop order. Supports partial payments — multiple records per order are allowed.

### Request Body

```json
{}
```

### Responses

- **201**: Collection recorded successfully
- **400**: No description
- **404**: No description

---

## GET /api/collections/by-shop

**Summary:** Get collections grouped by shop

Total amount, collected amount and pending balance per shop

### Responses

- **200**: Successful response

---

## GET /api/collections/by-vehicle

**Summary:** Get collections grouped by vehicle

Total collected amount and collection records grouped by vehicle/driver

### Responses

- **200**: Successful response

---

## GET /api/collections/order/{orderId}

**Summary:** Get all collection records for a specific order

Full collection history and summary for one shop order

### Parameters

- **orderId** (required) - Shop Order ID

### Responses

- **200**: Successful response
- **404**: No description

---

## PUT /api/collections/{id}

**Summary:** Update a collection record

Update amount, status, payment mode, or notes on an existing collection record

### Parameters

- **id** (required) - Collection record ID

### Request Body

```json
{}
```

### Responses

- **200**: Collection updated successfully
- **400**: No description
- **404**: No description

---

## DELETE /api/collections/{id}

**Summary:** Cancel a collection record

Soft-cancels a collection record by setting status to Cancelled

### Parameters

- **id** (required) - Collection record ID

### Responses

- **200**: Collection cancelled successfully
- **400**: No description
- **404**: No description

---
