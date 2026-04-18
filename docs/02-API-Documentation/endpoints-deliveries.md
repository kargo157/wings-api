# Deliveries

Delivery tracking and management

## GET /api/deliveries/summary

**Summary:** Get delivery summary

Retrieve shop orders grouped by scheduled delivery date and vehicle

### Responses

- **200**: Successful response

---

## GET /api/deliveries

**Summary:** Get all deliveries

Retrieve a list of all deliveries with related order information

### Responses

- **200**: Successful response

---

## POST /api/deliveries

**Summary:** Create a new delivery

Create a new delivery record and optionally link it to an order

### Request Body

```json
{}
```

### Responses

- **201**: Delivery created successfully
- **400**: No description

---

## GET /api/deliveries/{id}

**Summary:** Get delivery by ID

Retrieve a specific delivery with related order information

### Parameters

- **id** (required) - Delivery ID

### Responses

- **200**: Successful response
- **404**: No description

---

## PUT /api/deliveries/{id}

**Summary:** Update delivery

Update delivery information

### Parameters

- **id** (required) - No description

### Request Body

```json
{}
```

### Responses

- **200**: Delivery updated successfully
- **400**: No description
- **404**: No description

---

## DELETE /api/deliveries/{id}

**Summary:** Delete delivery

Delete a delivery record (unlinks from orders first)

### Parameters

- **id** (required) - No description

### Responses

- **200**: Delivery deleted successfully
- **404**: No description

---
