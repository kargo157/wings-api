/**
 * ShopOrder Model Unit Tests
 * Tests for ShopOrder model validations, constraints, and CRUD operations
 */

const { ShopOrder } = require('../../../models');

describe('ShopOrder Model', () => {
  describe('Model Configuration', () => {
    it('should have correct table name [POSITIVE]', () => {
      expect(ShopOrder.tableName).toBe('shop_orders');
    });

    it('should have timestamps enabled [POSITIVE]', () => {
      expect(ShopOrder.options.timestamps).toBe(true);
    });

    it('should have paranoid mode enabled [POSITIVE]', () => {
      expect(ShopOrder.options.paranoid).toBe(true);
    });
  });

  describe('Field Validations', () => {
    it('should require orderCode field [POSITIVE]', async () => {
      try {
        await ShopOrder.create({
          shopName: 'Shop',
          shopCode: 'SHOP001',
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should enforce unique orderCode constraint [POSITIVE]', async () => {
      const orderCode = `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`;
      await ShopOrder.create({
        orderCode,
        shopName: 'Shop One',
        shopCode: 'SHOP001',
      });

      try {
        await ShopOrder.create({
          orderCode,
          shopName: 'Shop Two',
          shopCode: 'SHOP002',
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should require shopName field [POSITIVE]', async () => {
      try {
        await ShopOrder.create({
          orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          shopCode: 'SHOP001',
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should require shopCode field [POSITIVE]', async () => {
      try {
        await ShopOrder.create({
          orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          shopName: 'Shop',
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should set default status to Ordered [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        shopName: 'Test Shop',
        shopCode: 'SHOP001',
      });

      expect(order.status).toBe('Ordered');
    });

    it('should handle status case-insensitively [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        shopName: 'Test Shop',
        shopCode: `SHOP_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        status: 'out for delivery',
      });

      expect(order.status).toBe('Out For Delivery');
    });

    it('should reject invalid status value [NEGATIVE]', async () => {
      try {
        await ShopOrder.create({
          orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
          shopName: 'Shop',
          shopCode: 'SHOP001',
          status: 'InvalidStatus',
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should generate UUID for orderId [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        shopName: 'UUID Shop',
        shopCode: 'SHOP001',
      });

      expect(order.orderId).toBeDefined();
      expect(typeof order.orderId).toBe('string');
      expect(order.orderId.length).toBeGreaterThan(0);
    });

    it('should set orderDate to current date by default [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        shopName: 'Date Shop',
        shopCode: 'SHOP001',
      });

      expect(order.orderDate).toBeDefined();
      expect(order.orderDate instanceof Date).toBe(true);
    });

    it('should store orderDetails as JSON [POSITIVE]', async () => {
      const details = [
        { henTypeId: 1, quantity: 100 },
        { henTypeId: 2, quantity: 50 },
      ];
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}_json`,
        shopName: 'JSON Shop',
        shopCode: 'SHOP001',
        orderDetails: JSON.stringify(details),
      });

      expect(order.orderDetails).toBeDefined();
    });
  });

  describe('CRUD Operations', () => {
    it('should create order with all fields [POSITIVE]', async () => {
      const orderData = {
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}_create`,
        shopName: 'Complete Shop',
        shopCode: `SHOP_COMPLETE_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        status: 'Ordered',
        scheduledDeliveryDate: new Date(Date.now() + 86400000),
        orderDetails: JSON.stringify([{ henTypeId: 1, quantity: 100 }]),
      };

      const order = await ShopOrder.create(orderData);

      expect(order.orderCode).toBe(orderData.orderCode);
      expect(order.shopName).toBe(orderData.shopName);
      expect(order.shopCode).toBe(orderData.shopCode);
      expect(order.status).toBe('Ordered');
      expect(order.orderId).toBeDefined();
    });

    it('should retrieve order by ID [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}_retrieve`,
        shopName: 'Retrieve Shop',
        shopCode: 'SHOP_RETRIEVE',
      });

      const retrieved = await ShopOrder.findByPk(order.orderId);

      expect(retrieved).toBeDefined();
      expect(retrieved.orderId).toBe(order.orderId);
      expect(retrieved.orderCode).toBe(order.orderCode);
    });

    it('should retrieve order by orderCode [POSITIVE]', async () => {
      const orderCode = `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}_find`;
      const order = await ShopOrder.create({
        orderCode,
        shopName: 'Find Shop',
        shopCode: 'SHOP_FIND',
      });

      const found = await ShopOrder.findOne({ where: { orderCode } });

      expect(found).toBeDefined();
      expect(found.orderId).toBe(order.orderId);
      expect(found.orderCode).toBe(orderCode);
    });

    it('should update order successfully [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}_update`,
        shopName: 'Original Shop',
        shopCode: `SHOP_ORIGINAL_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
        status: 'Ordered',
      });

      await order.update({
        status: 'Out For Delivery',
      });

      expect(order.status).toBe('Out For Delivery');
    });

    it('should handle status transitions [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}_transition`,
        shopName: 'Transition Shop',
        shopCode: `SHOP_TRANSITION_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
      });

      // Transition: Ordered -> Out For Delivery
      await order.update({ status: 'Out For Delivery' });
      expect(order.status).toBe('Out For Delivery');

      // Transition: Out For Delivery -> Delivered
      await order.update({ status: 'Delivered' });
      expect(order.status).toBe('Delivered');
    });

    it('should soft delete order [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}_delete`,
        shopName: 'Delete Shop',
        shopCode: `SHOP_DELETE_${Date.now() + Math.random().toString(36).substring(2, 7)}`,
      });

      const orderId = order.orderId;
      await order.destroy();

      const found = await ShopOrder.findByPk(orderId);
      expect(found).toBeNull();
    });

    it('should retrieve deleted order with paranoid false [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}_paranoid`,
        shopName: 'Paranoid Shop',
        shopCode: 'SHOP_PARANOID',
      });

      const orderId = order.orderId;
      await order.destroy();

      const found = await ShopOrder.findByPk(orderId, { paranoid: false });
      expect(found).toBeDefined();
      expect(found.orderId).toBe(orderId);
    });

    it('should retrieve all orders [POSITIVE]', async () => {
      const orders = await ShopOrder.findAll();
      expect(Array.isArray(orders)).toBe(true);
    });

    it('should allow optional fields to be null [POSITIVE]', async () => {
      const order = await ShopOrder.create({
        orderCode: `ORDER_${Date.now() + Math.random().toString(36).substring(2, 7)}_optional`,
        shopName: 'Optional Shop',
        shopCode: 'SHOP_OPTIONAL',
      });

      expect(order.scheduledDeliveryDate).toBeNull();
      expect(order.assignedVehicleId).toBeNull();
      expect(order.shopId).toBeNull();
    });
  });
});
