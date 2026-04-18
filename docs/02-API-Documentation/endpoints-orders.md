# Orders

Order management with line items and delivery data

## GET /api/orders

**Summary:** Get all orders

Retrieve all orders with shop, vehicle, order details, and delivery data map

### Responses

- **200**: Successful response

---

## POST /api/orders

**Summary:** Create a new order

Create a new order with order details and optional delivery data

### Request Body

```json
{}
```

### Responses

- **201**: Order created successfully
- **400**: No description

---

## GET /api/orders/{id}

**Summary:** Get order by ID

Retrieve a specific order with all related data

### Parameters

- **id** (required) - Order ID

### Responses

- **200**: Successful response
- **404**: No description

---

## PUT /api/orders/{id}

**Summary:** Update order

Update order status, schedule, assigned vehicle, or delivery data object

### Parameters

- **id** (required) - No description

### Request Body

```json
{}
```

### Responses

- **200**: Order updated successfully
- **404**: No description

---

## DELETE /api/orders/{id}

**Summary:** Delete order

Soft delete an order

### Parameters

- **id** (required) - No description

### Responses

- **200**: Order deleted successfully
- **404**: No description

---

## GET /api/orders/{id}/delivery

**Summary:** Get delivery data only

Retrieve the delivery JSON object for an order

### Parameters

- **id** (required) - No description

### Responses

- **200**: Successful response

---

## PATCH /api/orders/bulk-assign-poultry

**Summary:** Bulk assign poultry order to shop orders

Assign (or clear) a poultry order on multiple shop orders at once.
Vehicle and driver are automatically synced from the poultry order.
Pass `poultryOrderCode: null` to clear the assignment.


### Request Body

```json
{}
```

### Responses

- **200**: Orders updated successfully
- **400**: No description
- **404**: No description

---
