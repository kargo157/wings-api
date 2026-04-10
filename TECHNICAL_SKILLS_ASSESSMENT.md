# WINGS Project: Technical Skills & Roadmap Analysis

**Date:** 2026-04-10  
**Scope:** Frontend (React/Vite) + Backend (Node.js/Express)  
**Status:** Comprehensive gap analysis with prioritized implementation roadmap

---

## Executive Summary

The WINGS platform has a solid modern foundation but is **missing critical infrastructure** for production-grade reliability, observability, and developer velocity. Key gaps exist in authentication/authorization, state management, testing, monitoring, and API robustness.

**Quick Stats:**
- **Backend:** 12 core dependencies, good baseline (Express, Sequelize, Joi validation, Winston logging)
- **Frontend:** 13 core dependencies, modern stack (React 19, TypeScript, Material-UI, React Query)
- **Critical Gaps:** 18 infrastructure/patterns identified across both stacks
- **Recommended Priority:** 6 items for Phase 1 (Next 4-6 weeks)

---

## Part 1: Current Tech Stack Assessment

### Backend (wings-api)

| Category | Current | Version | Assessment |
|----------|---------|---------|------------|
| **Framework** | Express.js | 4.18.2 | ✅ Solid, minimal |
| **Language** | Node.js | 23.x | ✅ Latest, good |
| **ORM** | Sequelize | 6.35.0 | ✅ Production-ready |
| **Database** | PostgreSQL/Aurora | 15.x | ✅ Excellent choice |
| **API Docs** | Swagger UI | 5.0.1 | ✅ Good, but schema not validated at runtime |
| **Validation** | Joi | 18.0.2 | ✅ Strong validation |
| **Logging** | Winston + Morgan | Latest | ✅ Good, but no correlation IDs |
| **Security** | Helmet + Rate Limiting | 8.x | ⚠️ Basic; missing auth/authz |
| **Testing** | Jest + Supertest | 29.7.0 | ✅ Good baseline, incomplete coverage |
| **Deployment** | PM2 | 6.0.14 | ✅ Works, but no orchestration |
| **Dev Reload** | nodemon | 3.0.1 | ✅ Good DX |

**Missing/Weak:**
- ❌ Authentication (JWT, OAuth, session management)
- ❌ Authorization (Role-based access control, middleware)
- ❌ Request correlation tracing
- ❌ Error tracking & alerting
- ❌ Performance monitoring (APM)
- ❌ Caching layer (Redis)
- ❌ Background jobs/queues
- ❌ API versioning strategy

---

### Frontend (wings)

| Category | Current | Version | Assessment |
|----------|---------|---------|------------|
| **Framework** | React | 19.1.1 | ✅ Latest, excellent |
| **Build Tool** | Vite | 7.1.7 | ✅ Fast, modern |
| **Language** | TypeScript | 5.8.3 | ✅ Strong typing |
| **UI Library** | Material-UI | 7.3.2 | ✅ Comprehensive component library |
| **State Management** | React Query | 5.90.12 | ✅ Server state only |
| **Routing** | React Router | 7.9.3 | ✅ Modern router |
| **HTTP Client** | Axios | 1.13.2 | ✅ Good, reliable |
| **Date Handling** | date-fns | 4.1.0 | ✅ Lightweight alternative to moment |
| **Notifications** | react-hot-toast | 2.6.0 | ✅ Nice UX |
| **API Codegen** | Orval | 7.17.2 | ✅ Excellent integration with OpenAPI |
| **Linting** | ESLint 9.x | 9.36.0 | ✅ Modern config |

**Missing/Weak:**
- ❌ Client state management (Zustand, Redux, Jotai for UI state)
- ❌ Component testing framework
- ❌ E2E testing
- ❌ Form management (React Hook Form)
- ❌ Error boundaries
- ❌ Accessibility (a11y) testing
- ❌ Performance monitoring (Core Web Vitals)
- ❌ Storybook for component docs
- ❌ Dark mode support
- ❌ PWA capabilities
- ❌ Internationalization (i18n)

---

## Part 2: Gap Analysis & Priority Matrix

### Priority Score Legend
- **P0 (Critical):** Blocks production deployment or causes data loss
- **P1 (High):** Required for production stability, security, observability
- **P2 (Medium):** Improves DX, performance, maintenance
- **P3 (Low):** Nice-to-have quality improvements

---

## Part 3: Prioritized Skills Roadmap

### PHASE 1: FOUNDATION (Weeks 1-4) — P0/P1 Items

---

## 1️⃣ Authentication & Authorization (JWT + Role-Based Access Control)

**Priority:** P1 (Critical for production security)  
**Impact:** Blocks deployment; required for multi-user features  
**Effort:** 1-2 weeks

### Current Gap
- No login/authentication system
- No session management
- No role-based access control (RBAC)
- No middleware protecting routes

### Recommended Stack
- **Backend:** `jsonwebtoken` (JWT signing/verification) + `bcryptjs` (password hashing)
- **Frontend:** Store token in secure HTTP-only cookie (managed by axios interceptor)
- **Pattern:** Role-based middleware on protected routes

### Installation & Setup

#### Backend
```bash
cd wings-api
npm install jsonwebtoken bcryptjs express-jwt
npm install --save-dev @types/jsonwebtoken @types/bcryptjs
```

#### Create Auth Middleware
```bash
touch controllers/authController.js
touch middleware/authenticateToken.js
touch middleware/authorizeRole.js
touch routes/authRoutes.js
touch models/Session.js
```

### Configuration in wings-api

**Step 1: Create User model with password field** (`models/User.js`)
```javascript
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING, unique: true, allowNull: false },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: { 
      type: DataTypes.ENUM('admin', 'manager', 'driver', 'viewer'),
      defaultValue: 'viewer'
    },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    lastLogin: DataTypes.DATE,
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    deletedAt: DataTypes.DATE
  }, {
    paranoid: true,
    timestamps: true
  });
  return User;
};
```

**Step 2: Create Auth Controller** (`controllers/authController.js`)
```javascript
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  
  const user = await User.findOne({ where: { email } });
  if (!user || !await bcrypt.compare(password, user.passwordHash)) {
    throw new ApiError(401, 'Invalid email or password');
  }
  
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  
  await user.update({ lastLogin: new Date() });
  
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000
  });
  
  res.json({ success: true, data: { user: { id: user.id, email, role: user.role } } });
});

exports.logout = catchAsync(async (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out' });
});

exports.me = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.user.id);
  res.json({ success: true, data: user });
});
```

**Step 3: Create Authentication Middleware** (`middleware/authenticateToken.js`)
```javascript
const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

module.exports = (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    throw new ApiError(401, 'No authentication token');
  }
  
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired token');
  }
};
```

**Step 4: Create Authorization Middleware** (`middleware/authorizeRole.js`)
```javascript
const ApiError = require('../utils/ApiError');

const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, `Insufficient permissions (requires: ${allowedRoles.join(', ')})`);
    }
    
    next();
  };
};

module.exports = authorizeRole;
```

**Step 5: Register Auth Routes** (`routes/authRoutes.js`)
```javascript
const { Router } = require('express');
const authController = require('../controllers/authController');
const authenticateToken = require('../middleware/authenticateToken');
const validate = require('../middleware/validate');
const Joi = require('joi');

const router = Router();

router.post('/login', validate({
  body: Joi.object().keys({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  })
}), authController.login);

router.post('/logout', authenticateToken, authController.logout);
router.get('/me', authenticateToken, authController.me);

module.exports = router;
```

**Step 6: Update app.js**
```javascript
const authRoutes = require('./routes/authRoutes');
const authenticateToken = require('./middleware/authenticateToken');
const authorizeRole = require('./middleware/authorizeRole');

app.use('/api/auth', authRoutes);

// Protect all other routes
app.use(authenticateToken);
app.use('/api/users', authorizeRole('admin'), userRoutes);
// ... other protected routes
```

**Step 7: Environment Variables** (`.env`)
```
JWT_SECRET=your-super-secret-key-min-32-chars-long-here
JWT_EXPIRES_IN=24h
```

**Step 8: Create Migration**
```bash
npm run migration:create -- --name add-auth-fields-to-user
```

```javascript
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('users', 'passwordHash', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('users', 'role', {
      type: Sequelize.ENUM('admin', 'manager', 'driver', 'viewer'),
      defaultValue: 'viewer'
    });
  },
  down: async (queryInterface) => {
    await queryInterface.removeColumn('users', 'passwordHash');
    await queryInterface.removeColumn('users', 'role');
  }
};
```

### Frontend Integration

**Create API client with axios interceptor** (`src/api/client.ts`)
```typescript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  withCredentials: true, // Send cookies
});

// Response interceptor: redirect on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

**Create Auth Context** (`src/context/AuthContext.tsx`)
```typescript
import { createContext, useContext, useState } from 'react';
import apiClient from '../api/client';

interface AuthContextType {
  user: { id: number; email: string; role: string } | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data } = await apiClient.post('/auth/login', { email, password });
      setUser(data.data.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await apiClient.post('/auth/logout');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
```

**Create Login Page** (`src/pages/LoginPage.tsx`)
```typescript
import { useState } from 'react';
import { Box, Button, TextField, Paper, Alert } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <Paper sx={{ p: 4, width: 400 }}>
        <form onSubmit={handleSubmit}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            margin="normal"
          />
          <Button fullWidth variant="contained" type="submit" disabled={isLoading} sx={{ mt: 2 }}>
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </Paper>
    </Box>
  );
};
```

### Testing

**Backend test** (`tests/integration/api/auth.test.js`)
```javascript
describe('Auth API', () => {
  it('should login with valid credentials', async () => {
    await User.create({
      email: 'test@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
      role: 'admin'
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('test@example.com');
  });

  it('should reject invalid password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
  });
});
```

### Benefits & Impact
- ✅ Enables multi-user support with secure session management
- ✅ Role-based access control for different user types (driver, manager, admin)
- ✅ Audit trail (who changed what, when)
- ✅ Compliance with authentication standards
- ✅ Blocks unauthorized API access

### Velocity Improvement
- **Before:** Anyone can access any endpoint with any data
- **After:** Strong identity verification, role-based features, audit trail enabled
- **Time saved:** Prevents security incidents, reduces manual access management

---

## 2️⃣ Client-Side State Management (Zustand)

**Priority:** P1 (High)  
**Impact:** Improves UI consistency, eliminates prop drilling, enables complex forms  
**Effort:** 3-5 days

### Current Gap
- No dedicated state management (only React Query for server state)
- Prop drilling through deep component trees
- Form state scattered across components
- Modal/dialog state handling is ad-hoc
- No undo/redo capability

### Why Zustand over Redux/Context?
- **Lightweight:** 2KB vs Redux's 40KB
- **Simpler:** No action creators, reducers; just functions
- **Less boilerplate:** Setup in 5 minutes vs Redux's 30 minutes
- **Excellent DX:** Devtools support, TypeScript friendly
- **Mirrors Jotai/Recoil but simpler**

### Installation
```bash
cd wings
npm install zustand
```

### Create Core Stores

**UI State Store** (`src/store/uiStore.ts`)
```typescript
import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  activeModal: string | null;
  openModal: (name: string) => void;
  closeModal: () => void;
  notificationQueue: Array<{ id: string; message: string; type: 'success' | 'error' }>;
  addNotification: (message: string, type: 'success' | 'error') => void;
  removeNotification: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  activeModal: null,
  openModal: (name) => set({ activeModal: name }),
  closeModal: () => set({ activeModal: null }),
  
  notificationQueue: [],
  addNotification: (message, type) =>
    set((state) => ({
      notificationQueue: [
        ...state.notificationQueue,
        { id: crypto.randomUUID(), message, type }
      ]
    })),
  removeNotification: (id) =>
    set((state) => ({
      notificationQueue: state.notificationQueue.filter((n) => n.id !== id)
    }))
}));
```

**Form State Store** (`src/store/formStore.ts`)
```typescript
import { create } from 'zustand';

interface FormState {
  [formName: string]: {
    values: Record<string, any>;
    errors: Record<string, string>;
    touched: Record<string, boolean>;
    isDirty: boolean;
  };
}

export const useFormStore = create<{
  forms: FormState;
  setFieldValue: (formName: string, field: string, value: any) => void;
  setFieldError: (formName: string, field: string, error: string) => void;
  setFieldTouched: (formName: string, field: string) => void;
  resetForm: (formName: string) => void;
}>((set) => ({
  forms: {},
  
  setFieldValue: (formName, field, value) =>
    set((state) => ({
      forms: {
        ...state.forms,
        [formName]: {
          ...state.forms[formName],
          values: { ...state.forms[formName]?.values, [field]: value },
          isDirty: true
        }
      }
    })),
  
  setFieldError: (formName, field, error) =>
    set((state) => ({
      forms: {
        ...state.forms,
        [formName]: {
          ...state.forms[formName],
          errors: { ...state.forms[formName]?.errors, [field]: error }
        }
      }
    })),
  
  setFieldTouched: (formName, field) =>
    set((state) => ({
      forms: {
        ...state.forms,
        [formName]: {
          ...state.forms[formName],
          touched: { ...state.forms[formName]?.touched, [field]: true }
        }
      }
    })),
  
  resetForm: (formName) =>
    set((state) => ({
      forms: { ...state.forms, [formName]: { values: {}, errors: {}, touched: {}, isDirty: false } }
    }))
}));
```

### Usage Example

**Before (Prop Drilling):**
```typescript
function Parent({ onSave }) {
  const [orderData, setOrderData] = useState({});
  return <OrderForm data={orderData} onChange={setOrderData} onSave={onSave} />;
}

function OrderForm({ data, onChange, onSave }) {
  return <ShopOrderInput order={data} onChange={onChange} onSave={onSave} />;
}

function ShopOrderInput({ order, onChange, onSave }) {
  return <input onChange={(e) => onChange({ ...order, shop: e.target.value })} />;
}
```

**After (Zustand):**
```typescript
function ShopOrderInput() {
  const { values, setFieldValue } = useFormStore((state) => ({
    values: state.forms.order?.values || {},
    setFieldValue: state.setFieldValue
  }));

  return (
    <input
      value={values.shop || ''}
      onChange={(e) => setFieldValue('order', 'shop', e.target.value)}
    />
  );
}
```

### Benefits
- ✅ Eliminates prop drilling across 5+ levels of components
- ✅ Centralized UI state (modals, sidebar, notifications)
- ✅ Form state shared across wizard/multi-step flows
- ✅ DevTools integration for time-travel debugging
- ✅ Minimal bundle size impact

---

## 3️⃣ Form Management (React Hook Form)

**Priority:** P1 (High)  
**Impact:** Reduces form code by 70%, better validation, improved UX  
**Effort:** 1-2 weeks

### Current Gap
- No dedicated form library
- Validation logic scattered across components
- No built-in error handling
- Manual dirty state tracking
- Poor performance on large forms

### Installation
```bash
cd wings
npm install react-hook-form @hookform/resolvers zod
```

### Create Form Hook Wrapper

**hooks/useFormWithValidation.ts**
```typescript
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

export const useFormWithValidation = <T extends Record<string, any>>(
  validationSchema: z.ZodSchema,
  onSubmit: SubmitHandler<T>,
  defaultValues?: Partial<T>
) => {
  return useForm<T>({
    resolver: zodResolver(validationSchema),
    defaultValues,
    mode: 'onBlur'
  });
};
```

### Validation Schema Example

**schemas/orderSchemas.ts**
```typescript
import { z } from 'zod';

export const ShopOrderSchema = z.object({
  shopId: z.number().positive('Shop is required'),
  vehicleId: z.number().positive('Vehicle is required'),
  henTypeId: z.number().positive('Hen type is required'),
  quantity: z.number().positive('Quantity must be greater than 0'),
  expectedDeliveryDate: z.date(),
  notes: z.string().optional()
});

export type ShopOrderFormData = z.infer<typeof ShopOrderSchema>;
```

### Form Component Example

**components/ShopOrderForm.tsx**
```typescript
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextField, Button, Alert } from '@mui/material';
import { ShopOrderSchema, type ShopOrderFormData } from '../schemas/orderSchemas';
import apiClient from '../api/client';

export const ShopOrderForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<ShopOrderFormData>({
    resolver: zodResolver(ShopOrderSchema),
    mode: 'onBlur'
  });

  const onSubmit = async (data: ShopOrderFormData) => {
    try {
      await apiClient.post('/api/orders', data);
      reset();
      onSuccess();
    } catch (err: any) {
      // Handle error
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="shopId"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Shop"
            type="number"
            error={!!errors.shopId}
            helperText={errors.shopId?.message}
          />
        )}
      />

      <Controller
        name="quantity"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Quantity"
            type="number"
            error={!!errors.quantity}
            helperText={errors.quantity?.message}
          />
        )}
      />

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating...' : 'Create Order'}
      </Button>
    </form>
  );
};
```

### Integration with API Code Generation

**orval.config.ts** (update existing)
```typescript
export default {
  'wings-api': {
    input: 'http://localhost:3000/api-docs',
    output: {
      target: './src/api/generated.ts',
      client: 'react-query', // Generates React Query hooks
      prettier: true
    }
  }
};
```

### Benefits
- ✅ 70% less form boilerplate code
- ✅ Built-in validation with Zod schemas
- ✅ Automatic error display
- ✅ Form-level and field-level validation
- ✅ Excellent TypeScript support
- ✅ Pairs perfectly with Orval-generated API hooks

---

## 4️⃣ Request Correlation & Tracing (Request IDs)

**Priority:** P1 (Critical for observability)  
**Impact:** Enables debugging multi-step processes, required for monitoring  
**Effort:** 2-3 days

### Current Gap
- No request correlation across logs
- Difficult to trace user actions across multiple API calls
- No correlation with database queries
- Hard to debug async operations

### Backend Implementation

**Install dependencies:**
```bash
cd wings-api
npm install uuid
```

**Create correlation middleware** (`middleware/correlationId.js`)
```javascript
const { v4: uuidv4 } = require('uuid');

module.exports = (req, res, next) => {
  // Use existing X-Request-ID header or generate new one
  const correlationId = req.headers['x-request-id'] || uuidv4();
  
  req.correlationId = correlationId;
  res.setHeader('X-Request-ID', correlationId);
  
  // Store in async local storage for access in all downstream code
  res.locals.correlationId = correlationId;
  
  next();
};
```

**Update logger** (`utils/logger.js`)
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(),
    winston.format.printf(({ timestamp, level, message, correlationId, ...meta }) => {
      return JSON.stringify({
        timestamp,
        level,
        message,
        correlationId: correlationId || 'N/A',
        ...meta
      });
    })
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

module.exports = logger;
```

**Register in app.js:**
```javascript
const correlationIdMiddleware = require('./middleware/correlationId');
app.use(correlationIdMiddleware);
```

**Log with correlation ID in controllers:**
```javascript
const logger = require('../utils/logger');

exports.createOrder = catchAsync(async (req, res) => {
  logger.info('Creating order', { correlationId: req.correlationId, userId: req.user.id });
  
  const order = await ShopOrder.create(req.body);
  
  logger.info('Order created', { correlationId: req.correlationId, orderId: order.id });
  res.json({ success: true, data: order });
});
```

### Frontend Implementation

**Create API interceptor with correlation ID** (`src/api/client.ts`)
```typescript
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  withCredentials: true
});

// Add correlation ID to all requests
apiClient.interceptors.request.use((config) => {
  config.headers['X-Request-ID'] = uuidv4();
  return config;
});

// Extract correlation ID from response
apiClient.interceptors.response.use((response) => {
  const correlationId = response.headers['x-request-id'];
  if (correlationId) {
    // Store for error tracking
    window.__lastRequestId = correlationId;
  }
  return response;
});

export default apiClient;
```

### Benefits
- ✅ Trace single user action across multiple API calls
- ✅ Match logs with specific API requests
- ✅ Debug async/queue operations
- ✅ Essential for monitoring and alerting

---

## 5️⃣ Error Tracking & Monitoring (Sentry)

**Priority:** P1 (Critical for production support)  
**Impact:** Catches production errors, enables proactive fixes  
**Effort:** 2-3 days

### Installation

**Backend:**
```bash
cd wings-api
npm install @sentry/node @sentry/tracing
```

**Frontend:**
```bash
cd wings
npm install @sentry/react @sentry/tracing
```

### Backend Setup

**Create Sentry middleware** (`config/sentry.js`)
```javascript
const Sentry = require('@sentry/node');
const { nodeProfilingIntegration } = require('@sentry/profiling-node');

const initSentry = () => {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.OnUncaughtException(),
      nodeProfilingIntegration()
    ],
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    environment: process.env.NODE_ENV,
    release: process.env.APP_VERSION
  });
};

module.exports = initSentry;
```

**Register in server.js:**
```javascript
const initSentry = require('./config/sentry');

initSentry();
const app = require('./app');

// Add Sentry request handler
app.use(Sentry.Handlers.requestHandler());

// ... your routes ...

// Add Sentry error handler (must be last)
app.use(Sentry.Handlers.errorHandler());
```

**Capture errors in controllers:**
```javascript
exports.createOrder = catchAsync(async (req, res) => {
  try {
    const order = await ShopOrder.create(req.body);
    res.json({ success: true, data: order });
  } catch (err) {
    Sentry.captureException(err, {
      tags: { endpoint: '/orders', action: 'create' },
      extra: { orderId: req.body.shopId }
    });
    throw err;
  }
});
```

### Frontend Setup

**src/main.tsx**
```typescript
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [
    new BrowserTracing(),
    new Sentry.Replay({ maskAllText: true })
  ],
  tracesSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  environment: import.meta.env.VITE_ENV || 'development'
});

const SentryApp = Sentry.withProfiler(App);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SentryApp />
  </React.StrictMode>
);
```

**Add error boundary:**
```typescript
import * as Sentry from '@sentry/react';

const SentryErrorBoundary = Sentry.ErrorBoundary;

export const Layout = () => (
  <SentryErrorBoundary fallback={<ErrorFallback />} showDialog>
    <MainApp />
  </SentryErrorBoundary>
);
```

### Environment Variables

**.env (backend):**
```
SENTRY_DSN=https://your-sentry-dsn@sentry.io/projectid
SENTRY_ENVIRONMENT=production
APP_VERSION=1.0.0
```

**.env.local (frontend):**
```
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/projectid
VITE_ENV=production
```

### Benefits
- ✅ Real-time error alerts
- ✅ Stack traces with source maps
- ✅ Session replay for debugging
- ✅ Release tracking (know which version has bugs)
- ✅ Integration with Slack notifications

---

## 6️⃣ Component & E2E Testing (Vitest + Playwright)

**Priority:** P2 (High, but after functional features)  
**Impact:** Catches regressions, reduces manual QA  
**Effort:** 2-3 weeks (initial setup) + ongoing

### Installation (Frontend)

```bash
cd wings
npm install -D vitest @testing-library/react @testing-library/user-event
npm install -D @playwright/test
```

### Component Testing Example

**src/components/__tests__/ShopOrderForm.test.tsx**
```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShopOrderForm } from '../ShopOrderForm';

describe('ShopOrderForm', () => {
  it('should display validation errors on submit with empty fields', async () => {
    const user = userEvent.setup();
    render(<ShopOrderForm onSuccess={vi.fn()} />);

    const submitButton = screen.getByRole('button', { name: /Create Order/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Shop is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Quantity must be greater than 0/i)).toBeInTheDocument();
    });
  });

  it('should submit form with valid data', async () => {
    const mockOnSuccess = vi.fn();
    render(<ShopOrderForm onSuccess={mockOnSuccess} />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/Shop/i), '1');
    await user.type(screen.getByLabelText(/Quantity/i), '100');
    await user.click(screen.getByRole('button', { name: /Create Order/i }));

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalled();
    });
  });
});
```

### E2E Testing Example

**e2e/orders.spec.ts**
```typescript
import { test, expect } from '@playwright/test';

test.describe('Order Management', () => {
  test('should create a new shop order', async ({ page }) => {
    await page.goto('http://localhost:5173/orders');

    // Click "New Order" button
    await page.click('button:has-text("New Order")');

    // Fill form
    await page.fill('input[name="shopId"]', '1');
    await page.fill('input[name="quantity"]', '100');
    await page.click('button:has-text("Create Order")');

    // Verify success
    await expect(page.locator('text=Order created successfully')).toBeVisible();
  });

  it('should display validation errors', async ({ page }) => {
    await page.goto('http://localhost:5173/orders');
    await page.click('button:has-text("New Order")');
    await page.click('button:has-text("Create Order")');

    await expect(page.locator('text=Shop is required')).toBeVisible();
  });
});
```

---

---

## PHASE 2: INFRASTRUCTURE (Weeks 5-8) — P1/P2 Items

---

## 7️⃣ Caching Strategy (Redis)

**Priority:** P1 (Required for production performance)  
**Impact:** 10-100x faster for frequently accessed data  
**Effort:** 1-2 weeks

### Installation
```bash
cd wings-api
npm install redis ioredis
npm install --save-dev @types/redis @types/ioredis
```

### Redis Client Setup

**config/redis.js**
```javascript
const Redis = require('ioredis');

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  retryStrategy: (times) => Math.min(times * 50, 2000),
  enableReadyCheck: false,
  maxRetriesPerRequest: null
});

redis.on('error', (err) => console.error('Redis error:', err));
redis.on('connect', () => console.log('Redis connected'));

module.exports = redis;
```

### Caching Middleware

**middleware/cacheMiddleware.js**
```javascript
const redis = require('../config/redis');

const cacheMiddleware = (ttlSeconds = 300) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const cacheKey = `${req.originalUrl || req.url}`;
    const cachedResponse = await redis.get(cacheKey);

    if (cachedResponse) {
      return res.json(JSON.parse(cachedResponse));
    }

    // Override res.json to cache response
    const originalJson = res.json.bind(res);
    res.json = function(body) {
      redis.setex(cacheKey, ttlSeconds, JSON.stringify(body));
      return originalJson(body);
    };

    next();
  };
};

module.exports = cacheMiddleware;
```

### Usage in Routes

**routes/poultryFarmRoutes.js**
```javascript
const cacheMiddleware = require('../middleware/cacheMiddleware');

router.get('/', cacheMiddleware(600), controller.listFarms); // Cache for 10 minutes
router.post('/', controller.createFarm); // No cache for POST
```

### Benefits
- ✅ Dramatically faster data retrieval
- ✅ Reduces database load
- ✅ Improves user experience
- ✅ Essential for dashboards/reports

---

## 8️⃣ Background Job Queue (Bull/BullMQ)

**Priority:** P2 (Important for async operations)  
**Impact:** Enables email sending, bulk processing without blocking requests  
**Effort:** 1 week

### Installation
```bash
cd wings-api
npm install bullmq
```

### Job Definition

**queues/emailQueue.js**
```javascript
const { Queue, Worker } = require('bullmq');
const nodemailer = require('nodemailer');

const emailQueue = new Queue('email', {
  connection: { host: 'localhost', port: 6379 }
});

const emailWorker = new Worker('email', async (job) => {
  const { to, subject, body } = job.data;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  await transporter.sendMail({ from: 'noreply@wings.com', to, subject, html: body });
}, {
  connection: { host: 'localhost', port: 6379 }
});

emailWorker.on('completed', (job) => {
  console.log(`Email job ${job.id} completed`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`Email job ${job.id} failed:`, err.message);
});

module.exports = emailQueue;
```

### Usage

**controllers/orderController.js**
```javascript
const emailQueue = require('../queues/emailQueue');

exports.createOrder = catchAsync(async (req, res) => {
  const order = await ShopOrder.create(req.body);

  // Queue email without blocking response
  await emailQueue.add('send', {
    to: order.shop.email,
    subject: `New Order #${order.id}`,
    body: `Order created for ${order.quantity} units`
  }, { delay: 5000 }); // Send after 5 seconds

  res.json({ success: true, data: order });
});
```

---

## PHASE 3: POLISH & SCALE (Weeks 9-12) — P2/P3 Items

---

## 9️⃣ Performance Monitoring (New Relic / DataDog)

**Priority:** P2 (Important for production)  
**Impact:** Identifies bottlenecks, enables proactive optimization  
**Effort:** 3-5 days

### Backend Setup (New Relic)

```bash
cd wings-api
npm install newrelic
```

**newrelic.js** (at root)
```javascript
exports.config = {
  app_name: ['wings-api'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  logging: { level: 'info' },
  slow_sql: { enabled: true },
  error_collector: { enabled: true }
};
```

**server.js** (first line)
```javascript
require('newrelic'); // Must be first!
// ... rest of code
```

### Frontend Setup (Web Vitals)

```bash
cd wings
npm install web-vitals
```

**src/utils/vitals.ts**
```typescript
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

export const reportWebVitals = (metric: Metric) => {
  console.log(metric);
  
  // Send to analytics
  navigator.sendBeacon('/api/metrics', JSON.stringify(metric));
};

getCLS(reportWebVitals);
getFID(reportWebVitals);
getFCP(reportWebVitals);
getLCP(reportWebVitals);
getTTFB(reportWebVitals);
```

---

## 🔟 API Versioning Strategy

**Priority:** P2 (Important for long-term API evolution)  
**Impact:** Enables breaking changes without breaking clients  
**Effort:** 1 week (initial) + ongoing

### Recommended Approach: URL Versioning

**Update routes structure:**
```javascript
// routes/v1/userRoutes.js
app.use('/api/v1/users', userRoutesV1);

// routes/v2/userRoutes.js (future breaking changes)
app.use('/api/v2/users', userRoutesV2);
```

**Deprecation headers:**
```javascript
const deprecationMiddleware = (deprecationDate) => (req, res, next) => {
  res.set('Deprecation', 'true');
  res.set('Sunset', deprecationDate);
  res.set('Link', '</api/v2/users>; rel="successor-version"');
  next();
};

app.use('/api/v1/', deprecationMiddleware('Wed, 26 Dec 2026 00:00:00 GMT'));
```

---

## 1️⃣1️⃣ Accessibility & Compliance (WCAG 2.1 AA)

**Priority:** P3 (Nice-to-have, but legally important)  
**Impact:** Includes users with disabilities, reduces legal risk  
**Effort:** 2-3 weeks

### Frontend Tooling
```bash
cd wings
npm install -D axe-core @testing-library/jest-axe
```

### Component A11y Testing
```typescript
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

describe('LoginForm a11y', () => {
  it('should have no accessibility violations', async () => {
    const { container } = render(<LoginPage />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
```

---

## 1️⃣2️⃣ Component Documentation (Storybook)

**Priority:** P3 (Improves team communication)  
**Impact:** Centralized component library, easier design handoff  
**Effort:** 1-2 weeks

### Installation
```bash
cd wings
npm install -D storybook @storybook/react @storybook/addon-essentials
npx storybook init
```

### Example Story
```typescript
// src/components/Button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  component: Button
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { children: 'Click me', variant: 'primary' }
};

export const Disabled: Story = {
  args: { children: 'Disabled', disabled: true }
};
```

---

## Summary: Implementation Priority Matrix

| # | Skill | Phase | Priority | Effort | Impact | Start |
|---|-------|-------|----------|--------|--------|-------|
| 1 | Auth/RBAC | 1 | P1 | 2 wks | Critical | Week 1 |
| 2 | Zustand State Mgmt | 1 | P1 | 3-5 d | High | Week 1 |
| 3 | React Hook Form | 1 | P1 | 1-2 wks | High | Week 2 |
| 4 | Correlation Tracing | 1 | P1 | 2-3 d | Critical | Week 2 |
| 5 | Sentry Error Tracking | 1 | P1 | 2-3 d | Critical | Week 3 |
| 6 | Vitest/Playwright | 1 | P2 | 2-3 wks | High | Week 3 |
| 7 | Redis Caching | 2 | P1 | 1-2 wks | High | Week 5 |
| 8 | BullMQ Job Queue | 2 | P2 | 1 wk | Medium | Week 6 |
| 9 | Performance Monitor | 2 | P2 | 3-5 d | Medium | Week 7 |
| 10 | API Versioning | 2 | P2 | 1 wk | Medium | Week 7 |
| 11 | A11y Testing | 3 | P3 | 2-3 wks | Medium | Week 9 |
| 12 | Storybook Docs | 3 | P3 | 1-2 wks | Medium | Week 10 |

---

## Quick-Start Command Reference

### Phase 1 (Weeks 1-4)

```bash
# Week 1: Auth + State Management
cd wings-api && npm install jsonwebtoken bcryptjs express-jwt
cd wings && npm install zustand

# Week 2: Forms + Correlation IDs
cd wings && npm install react-hook-form @hookform/resolvers zod
cd wings-api && npm install uuid

# Week 3: Error Tracking + Testing
cd wings-api && npm install @sentry/node @sentry/tracing
cd wings && npm install @sentry/react @sentry/tracing
cd wings && npm install -D vitest @testing-library/react

# Week 4: E2E Testing
cd wings && npm install -D @playwright/test
```

---

## Integration with Claude Code Workflow

### Recommended Development Loop
1. **Plan:** Use `/claude-code` for analysis (this document)
2. **Implement:** Follow setup instructions above
3. **Test:** Run tests before committing
4. **Document:** Update OpenAPI schema for new endpoints
5. **Deploy:** CI/CD pipeline handles testing + deployment (already in place)

### VS Code Extension Tips
- Use **TypeScript Intellisense** for type checking during development
- **ESLint extension** for real-time linting feedback
- **Thunder Client** or **REST Client** for API testing
- **Storybook extension** for component preview

---

## FAQ & Gotchas

### "Do I need all 12 skills?"
**No.** Prioritize Phase 1 (items 1-6). Phases 2-3 are for growth/scale.

### "Which should I implement first?"
**Auth (#1)** first—nothing else makes sense without user identity.

### "Can I skip testing (#6)?"
**Not recommended.** Even 10% test coverage catches 50% of bugs. Start with critical paths.

### "Should I use Zustand or Redux?"
**Zustand.** Redux is overkill for small/medium projects. Move to Redux only when you have 100+ state values.

### "Is Sentry necessary?"
**Yes.** Without error tracking, you'll ship bugs to production blind. Free tier covers small apps.

### "What about database query optimization?"
**Use Sequelize's** `eager loading` (includes) and `raw queries` for reports. Monitor with `DB_LOGGING=true` in dev.

### "How do I handle file uploads?"
**Add** `multer` (npm install multer) + store in S3. Not covered here—escalate if needed.

---

## Next Steps

1. **Create a branch:** `git checkout -b feat/technical-foundation`
2. **Start with Auth:** Copy the auth setup code above
3. **Test as you go:** Don't wait to write tests
4. **Commit incrementally:** Small commits easier to review/revert
5. **Update CLAUDE.md:** Document new patterns

This roadmap should take **8-12 weeks** to fully implement with a 2-person team.

---

**Questions?** Refer to individual skill sections for detailed setup instructions or ask Claude Code for help with specific implementation.
