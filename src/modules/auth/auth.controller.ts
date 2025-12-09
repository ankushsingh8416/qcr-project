import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { successResponse, errorResponse } from '../../utils/response.util';

const authService = new AuthService();

interface AuthRequest extends Request {
  user?: {
    id: number;
    username: string;
    email: string;
    name: string;
  };
}

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json(errorResponse('Username and password are required'));
      }

      const result = await authService.login(username, password);
      res.json(successResponse(result, 'Login successful'));
    } catch (error: any) {
      res.status(401).json(errorResponse(error.message));
    }
  }

  async generateQR(req: AuthRequest, res: Response) {
    try {
      const waiterId = req.user!.id;
      const result = await authService.generateQRToken(waiterId);
      res.json(successResponse(result, 'QR token generated'));
    } catch (error: any) {
      res.status(500).json(errorResponse(error.message));
    }
  }

  // NEW METHOD: Generate public QR token
  async generatePublicQR(req: Request, res: Response) {
    try {
      const result = await authService.generatePublicQRToken();
      res.json(successResponse(result, 'Public QR token generated'));
    } catch (error: any) {
      res.status(500).json(errorResponse(error.message));
    }
  }

  async verifyQR(req: Request, res: Response) {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json(errorResponse('QR token is required'));
      }

      const result = await authService.verifyQRToken(token);
      res.json(successResponse(result, 'QR verification successful'));
    } catch (error: any) {
      res.status(401).json(errorResponse(error.message));
    }
  }

  async getProfile(req: AuthRequest, res: Response) {
    try {
      res.json(successResponse(req.user, 'Profile fetched'));
    } catch (error: any) {
      res.status(500).json(errorResponse(error.message));
    }
  }
}
