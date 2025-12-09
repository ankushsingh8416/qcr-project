import pool from '../../config/database';

export class TableService {
  async getAllTables(floorId?: number) {
    let query = `
      SELECT t.*, f.name as floor_name, w.name as waiter_name 
      FROM tables t 
      LEFT JOIN floors f ON t.floor_id = f.id 
      LEFT JOIN waiters w ON t.current_waiter_id = w.id
    `;
    const params: any[] = [];

    if (floorId) {
      query += ' WHERE t.floor_id = $1';
      params.push(floorId);
    }

    const result = await pool.query(query, params);
    return result.rows;
  }

  async getTableById(tableId: number) {
    const result = await pool.query(
      `SELECT t.*, f.name as floor_name, w.name as waiter_name 
       FROM tables t 
       LEFT JOIN floors f ON t.floor_id = f.id 
       LEFT JOIN waiters w ON t.current_waiter_id = w.id 
       WHERE t.id = $1`,
      [tableId]
    );

    if (result.rows.length === 0) {
      throw new Error('Table not found');
    }

    return result.rows[0];
  }

  async assignTable(tableId: number, waiterId: number) {
    // Check if table exists and is vacant
    const tableResult = await pool.query(
      'SELECT * FROM tables WHERE id = $1',
      [tableId]
    );

    if (tableResult.rows.length === 0) {
      throw new Error('Table not found');
    }

    const table = tableResult.rows[0];

    if (table.current_waiter_id) {
      throw new Error('Table is already assigned');
    }

    await pool.query(
      `UPDATE tables 
       SET current_waiter_id = $1, status = 'occupied', updated_at = NOW() 
       WHERE id = $2`,
      [waiterId, tableId]
    );

    return await this.getTableById(tableId);
  }

  async unassignTable(tableId: number, waiterId: number) {
    const tableResult = await pool.query(
      'SELECT * FROM tables WHERE id = $1',
      [tableId]
    );

    if (tableResult.rows.length === 0) {
      throw new Error('Table not found');
    }

    const table = tableResult.rows[0];

    if (table.current_waiter_id !== waiterId) {
      throw new Error('You are not assigned to this table');
    }

    await pool.query(
      `UPDATE tables 
       SET current_waiter_id = NULL, status = 'vacant', updated_at = NOW() 
       WHERE id = $1`,
      [tableId]
    );

    return await this.getTableById(tableId);
  }

  async getWaiterTables(waiterId: number) {
    const result = await pool.query(
      `SELECT t.*, f.name as floor_name 
       FROM tables t 
       LEFT JOIN floors f ON t.floor_id = f.id 
       WHERE t.current_waiter_id = $1`,
      [waiterId]
    );

    return result.rows;
  }
}
