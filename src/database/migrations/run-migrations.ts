import pool from '../../config/database';
import fs from 'fs';
import path from 'path';

const runMigrations = async () => {
  try {
    console.log('🔄 Running migrations...');
    
    const migrationFile = path.join(__dirname, '001-create-tables.sql');
    const sql = fs.readFileSync(migrationFile, 'utf-8');
    
    await pool.query(sql);
    
    console.log('✅ Migrations completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

runMigrations();
