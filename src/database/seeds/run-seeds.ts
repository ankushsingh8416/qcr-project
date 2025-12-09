import pool from '../../config/database';
import { hashPassword } from '../../utils/hash.util';

const runSeeds = async () => {
  try {
    // Seed Floors
    await pool.query(`
      INSERT INTO floors (name, floor_number, description) VALUES
      ('Ground Floor', 0, 'Main dining area'),
      ('First Floor', 1, 'VIP section'),
      ('Second Floor', 2, 'Terrace seating')
      ON CONFLICT DO NOTHING
    `);

    // Seed Tables
    await pool.query(`
      INSERT INTO tables (floor_id, table_number, capacity, status) VALUES
      (1, 'G1', 4, 'vacant'),
      (1, 'G2', 2, 'vacant'),
      (1, 'G3', 6, 'vacant'),
      (2, 'F1', 4, 'vacant'),
      (2, 'F2', 8, 'vacant'),
      (3, 'T1', 4, 'vacant'),
      (3, 'T2', 2, 'vacant'),
      (3, 'T3', 6, 'vacant')
      ON CONFLICT DO NOTHING
    `);

    // Seed Waiters
    const hashedPassword = await hashPassword('password123');
    await pool.query(`
      INSERT INTO waiters (username, password, email, name) VALUES
      ('waiter1', $1, 'waiter1@qsr.com', 'John Doe'),
      ('waiter2', $1, 'waiter2@qsr.com', 'Jane Smith'),
      ('waiter3', $1, 'waiter3@qsr.com', 'Bob Wilson'),
      ('waiter4', $1, 'waiter4@qsr.com', 'Alice Brown')
      ON CONFLICT DO NOTHING
    `, [hashedPassword]);

    // Seed Menu Categories
    await pool.query(`
      INSERT INTO menu_categories (name, description, display_order) VALUES
      ('Starters', 'Appetizers and starters', 1),
      ('Main Course', 'Main dishes', 2),
      ('Beverages', 'Drinks and beverages', 3),
      ('Desserts', 'Sweet treats', 4),
      ('Snacks', 'Quick bites', 5)
      ON CONFLICT DO NOTHING
    `);

    // Seed Menu Items
    await pool.query(`
      INSERT INTO menu_items (category_id, name, description, price, is_available) VALUES
      (1, 'Spring Rolls', 'Crispy vegetable spring rolls', 5.99, true),
      (1, 'Garlic Bread', 'Toasted bread with garlic butter', 3.99, true),
      (2, 'Grilled Chicken', 'Herb marinated grilled chicken', 12.99, true),
      (2, 'Pasta Alfredo', 'Creamy pasta with mushrooms', 10.99, true),
      (2, 'Veggie Burger', 'Plant-based burger with fries', 9.99, true),
      (3, 'Coca Cola', 'Chilled soft drink', 2.49, true),
      (3, 'Fresh Lemonade', 'Homemade lemonade', 3.49, true),
      (3, 'Iced Coffee', 'Cold brew coffee', 4.49, true),
      (4, 'Chocolate Cake', 'Rich chocolate cake slice', 5.99, true),
      (4, 'Ice Cream', 'Vanilla ice cream', 3.99, true),
      (5, 'French Fries', 'Crispy golden fries', 4.49, true),
      (5, 'Nachos', 'Cheese nachos with salsa', 6.99, true)
      ON CONFLICT DO NOTHING
    `);

    console.log('✓ Seed data inserted successfully');
    console.log('\nTest Credentials:');
    console.log('Username: waiter1, Password: password123');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

runSeeds();
