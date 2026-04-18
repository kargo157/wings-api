# Coding Standards

## File & Folder Naming

- **Files:** camelCase for JavaScript files
  - ✅ `orderController.js`
  - ❌ `OrderController.js` or `order_controller.js`

- **Folders:** kebab-case (lowercase with hyphens)
  - ✅ `delivery-routes/`
  - ❌ `deliveryRoutes/` or `delivery_routes/`

- **Database Migrations:** timestamp prefix + kebab-case
  - ✅ `20240418150000-create-orders.js`
  - ❌ `001-createOrders.js`

## JavaScript Style

### Variables & Functions

```javascript
// ✅ Good: camelCase
const maxRetries = 3;
function calculateTotal() { }

// ❌ Bad: snake_case or SCREAMING_SNAKE_CASE (except constants)
const max_retries = 3;
const MAX_RETRIES = 3; // Only for true constants

// ✅ Good: const by default
const maxRetries = 3;
let counter = 0; // Only when needed
var old = 'avoid'; // ❌ Never use var

// ✅ Good: meaningful names
function validateOrderInput(order) { }
const shopCode = order.code;

// ❌ Bad: unclear names
function validate(o) { }
const c = o.code;
```

### Constants

```javascript
// ✅ Good: SCREAMING_SNAKE_CASE for true constants
const MAX_ORDER_ITEMS = 100;
const DATABASE_TIMEOUT = 5000;
const ORDER_STATUS = {
  PENDING: 'Pending',
  COMPLETED: 'Completed'
};

// ❌ Bad: using for non-constants
const USER = getUser(); // Don't use SCREAMING_CASE for dynamic values
```

### Functions & Methods

```javascript
// ✅ Good: verb + noun, clear purpose
async function createOrder(orderData) { }
function isValidEmail(email) { }
function getOrderById(id) { }
function validateUserPermissions(user, resource) { }

// ❌ Bad: unclear verbs or naming
async function process(data) { }
function check(email) { }
function data(id) { }
```

### Arrow Functions vs Regular Functions

```javascript
// ✅ Good: arrow functions for callbacks/closures
const numbers = [1, 2, 3];
const doubled = numbers.map(n => n * 2);

// ✅ Good: regular functions for main logic
function createOrder(data) {
  return Order.create(data);
}

// ❌ Inconsistent: mixing styles unnecessarily
const callback = function() { };
const validate = () => { };
```

## Code Organization

### Controllers

```javascript
// ✅ Good structure
async function createOrder(req, res, next) {
  try {
    // 1. Validation
    const { error, value } = orderSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details });
    }

    // 2. Business logic
    const order = await Order.create(value);

    // 3. Response
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err); // Pass to error handler
  }
}

// ❌ Bad: mixing concerns, no error handling
function createOrder(req, res) {
  const order = Order.create(req.body);
  res.json(order);
}
```

### Models

```javascript
// ✅ Good: clear model definition
module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define('Order', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    code: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('Pending', 'Completed'),
      defaultValue: 'Pending'
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE
  }, {
    tableName: 'orders',
    underscored: false // Use camelCase in code
  });

  Order.associate = (models) => {
    Order.belongsTo(models.Shop);
  };

  return Order;
};
```

## Comments & Documentation

```javascript
// ✅ Good: JSDoc comments for functions
/**
 * Calculate total price for order
 * @param {Array} items - Array of order items
 * @param {Number} taxRate - Tax percentage (0-100)
 * @returns {Number} Total price with tax
 */
function calculateTotal(items, taxRate) {
  return items.reduce((sum, item) => sum + item.price, 0) * (1 + taxRate / 100);
}

// ✅ Good: inline comments for complex logic
if (delivery.status === 'Completed' && !delivery.receiptId) {
  // Generate receipt for completed delivery
  await generateReceipt(delivery);
}

// ❌ Bad: obvious comments
const user = await User.findById(id); // Find user by ID
const total = 0; // Set total to 0

// ❌ Bad: outdated comments
// TODO: Fix this someday (from 2023, never done)
// HACK: This is broken but we'll fix it later
```

## Error Handling

```javascript
// ✅ Good: explicit error handling
try {
  const user = await User.findById(id);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  return user;
} catch (error) {
  logger.error('Error fetching user', { userId: id, error });
  throw error;
}

// ❌ Bad: silently fail
try {
  const user = await User.findById(id);
  return user;
} catch (error) {
  console.log('error');
}

// ❌ Bad: catch-all without action
try {
  await someAsyncOperation();
} catch (error) {
  // Ignore errors
}
```

## Async/Await vs Promises

```javascript
// ✅ Good: async/await is cleaner
async function getOrderWithShop(orderId) {
  const order = await Order.findById(orderId);
  const shop = await Shop.findById(order.shopId);
  return { order, shop };
}

// ✅ Acceptable: Promise chains when needed
function getOrderWithShop(orderId) {
  return Order.findById(orderId)
    .then(order => Shop.findById(order.shopId)
      .then(shop => ({ order, shop }))
    );
}

// ❌ Bad: mixed patterns
function getOrderWithShop(orderId) {
  let order;
  return Order.findById(orderId)
    .then(o => {
      order = o;
      return Shop.findById(o.shopId);
    })
    .then(shop => [order, shop]);
}
```

## Logging

```javascript
// ✅ Good: structured logging
logger.info('Order created', { orderId: 123, shopCode: 'SH001' });
logger.error('Database error', { operation: 'Order.create', error: err });
logger.debug('Delivery status', { deliveryId: 456, status: 'Completed' });

// ❌ Bad: console logs
console.log('Order created');
console.error('Error!');
console.log(entireObject); // Too verbose
```

## ESLint Configuration

Run before committing:

```bash
npm run lint
```

Key ESLint rules:
- No unused variables
- No `console.log()` (except warn/error)
- Use `const` by default
- Require semicolons
- 2-space indentation

---

See [[Git-Workflow]] for commit message standards.
