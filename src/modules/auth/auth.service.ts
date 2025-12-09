import pool from '../../config/database';
import { hashPassword, comparePassword } from '../../utils/hash.util';
import { generateToken } from '../../utils/jwt.util';
import { generateQRToken, getQRTokenExpiry } from '../../utils/qr.util';

export class AuthService {
  async login(username: string, password: string) {
    const result = await pool.query(
      'SELECT * FROM waiters WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid credentials');
    }

    const waiter = result.rows[0];

    const isPasswordValid = await comparePassword(password, waiter.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Update last login
    await pool.query(
      'UPDATE waiters SET last_login = NOW() WHERE id = $1',
      [waiter.id]
    );

    const token = generateToken({
      id: waiter.id,
      username: waiter.username,
      email: waiter.email,
      name: waiter.name,
    });

    return {
      token,
      waiter: {
        id: waiter.id,
        username: waiter.username,
        email: waiter.email,
        name: waiter.name,
      },
    };
  }

  async generateQRToken(waiterId: number) {
    const token = generateQRToken();
    const expiresAt = getQRTokenExpiry();

    await pool.query(
      'INSERT INTO qr_tokens (token, waiter_id, expires_at) VALUES ($1, $2, $3)',
      [token, waiterId, expiresAt]
    );

    return { token, expiresAt };
  }

  // NEW METHOD: Generate public QR token (no authentication required)
  async generatePublicQRToken() {
    const token = generateQRToken();
    const expiresAt = getQRTokenExpiry();

    // Use a default waiter (waiter1) for public QR generation
    const waiterResult = await pool.query(
      'SELECT id FROM waiters WHERE username = $1',
      ['waiter1']
    );

    if (waiterResult.rows.length === 0) {
      throw new Error('Default waiter not found');
    }

    const waiterId = waiterResult.rows[0].id;

    await pool.query(
      'INSERT INTO qr_tokens (token, waiter_id, expires_at) VALUES ($1, $2, $3)',
      [token, waiterId, expiresAt]
    );

    return { token, expiresAt };
  }

  async verifyQRToken(token: string) {
    const result = await pool.query(
      `SELECT qt.*, w.id, w.username, w.email, w.name 
       FROM qr_tokens qt 
       JOIN waiters w ON qt.waiter_id = w.id 
       WHERE qt.token = $1 AND qt.is_used = false AND qt.expires_at > NOW()`,
      [token]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid or expired QR token');
    }

    const data = result.rows[0];

    // Mark token as used
    await pool.query(
      'UPDATE qr_tokens SET is_used = true WHERE id = $1',
      [data.id]
    );

    const jwtToken = generateToken({
      id: data.waiter_id,
      username: data.username,
      email: data.email,
      name: data.name,
    });

    return {
      token: jwtToken,
      waiter: {
        id: data.waiter_id,
        username: data.username,
        email: data.email,
        name: data.name,
      },
    };
  }
}
