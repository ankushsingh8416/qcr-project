import pool from '../../config/database';
import { v4 as uuidv4 } from 'uuid';

export class OrderService {
  async createOrder(waiterId: number, tableId: number, items: any[], instructions?: string) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Verify table is assigned to waiter
      const tableResult = await client.query(
        'SELECT * FROM tables WHERE id = $1 AND current_waiter_id = $2',
        [tableId, waiterId]
      );

      if (tableResult.rows.length === 0) {
        throw new Error('Table not assigned to you');
      }

      // Verify all items are available
      const itemIds = items.map(item => item.menuItemId);
      const menuItemsResult = await client.query(
        'SELECT * FROM menu_items WHERE id = ANY($1) AND is_available = true',
        [itemIds]
      );

      if (menuItemsResult.rows.length !== itemIds.length) {
        throw new Error('Some menu items are not available');
      }

      // Generate unique order number
      const orderNumber = `ORD-${Date.now()}-${uuidv4().slice(0, 4).toUpperCase()}`;

      // Calculate total
      let totalAmount = 0;
      const orderItems = items.map(item => {
        const menuItem = menuItemsResult.rows.find(mi => mi.id === item.menuItemId);
        const subtotal = menuItem.price * item.quantity;
        totalAmount += subtotal;
        return {
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          unitPrice: menuItem.price,
          subtotal,
          instructions: item.instructions
        };
      });

      // Create order
      const orderResult = await client.query(
        `INSERT INTO orders (table_id, waiter_id, order_number, total_amount, status, instructions) 
         VALUES ($1, $2, $3, $4, 'pending', $5) 
         RETURNING *`,
        [tableId, waiterId, orderNumber, totalAmount, instructions]
      );

      const order = orderResult.rows[0];

      // Create order items
      for (const item of orderItems) {
        await client.query(
          `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, subtotal, instructions) 
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [order.id, item.menuItemId, item.quantity, item.unitPrice, item.subtotal, item.instructions]
        );
      }

      await client.query('COMMIT');

      return await this.getOrderById(order.id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getOrderById(orderId: number) {
    const orderResult = await pool.query(
      `SELECT o.*, t.table_number, w.name as waiter_name 
       FROM orders o 
       LEFT JOIN tables t ON o.table_id = t.id 
       LEFT JOIN waiters w ON o.waiter_id = w.id 
       WHERE o.id = $1`,
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      throw new Error('Order not found');
    }

    const order = orderResult.rows[0];

    // Get order items
    const itemsResult = await pool.query(
      `SELECT oi.*, mi.name as item_name, mi.description 
       FROM order_items oi 
       LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id 
       WHERE oi.order_id = $1`,
      [orderId]
    );

    order.items = itemsResult.rows;
    return order;
  }

  async updateOrderStatus(orderId: number, status: string, waiterId: number) {
    const orderResult = await pool.query(
      'SELECT * FROM orders WHERE id = $1 AND waiter_id = $2',
      [orderId, waiterId]
    );

    if (orderResult.rows.length === 0) {
      throw new Error('Order not found or unauthorized');
    }

    await pool.query(
      'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2',
      [status, orderId]
    );

    return await this.getOrderById(orderId);
  }

  async getTableOrders(tableId: number) {
    const result = await pool.query(
      `SELECT o.*, w.name as waiter_name 
       FROM orders o 
       LEFT JOIN waiters w ON o.waiter_id = w.id 
       WHERE o.table_id = $1 
       ORDER BY o.created_at DESC`,
      [tableId]
    );

    return result.rows;
  }

  async getWaiterOrders(waiterId: number) {
    const result = await pool.query(
      `SELECT o.*, t.table_number 
       FROM orders o 
       LEFT JOIN tables t ON o.table_id = t.id 
       WHERE o.waiter_id = $1 
       ORDER BY o.created_at DESC`,
      [waiterId]
    );

    return result.rows;
  }
}
