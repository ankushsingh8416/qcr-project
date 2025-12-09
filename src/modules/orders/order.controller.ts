import { Request, Response } from 'express';
import { OrderService } from './order.service';
import { successResponse, errorResponse } from '../../utils/response.util';

const orderService = new OrderService();

interface AuthRequest extends Request {
  user?: {
    id: number;
    username: string;
    email: string;
    name: string;
  };
}

export class OrderController {
  async createOrder(req: AuthRequest, res: Response) {
    try {
      const waiterId = req.user!.id;
      const { tableId, items, instructions } = req.body;

      if (!tableId || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json(errorResponse('Invalid request data'));
      }

      const order = await orderService.createOrder(waiterId, tableId, items, instructions);
      res.status(201).json(successResponse(order, 'Order created successfully'));
    } catch (error: any) {
      res.status(400).json(errorResponse(error.message));
    }
  }

  async getOrderById(req: Request, res: Response) {
    try {
      const orderId = parseInt(req.params.id);
      const order = await orderService.getOrderById(orderId);
      res.json(successResponse(order));
    } catch (error: any) {
      res.status(404).json(errorResponse(error.message));
    }
  }

  async updateOrderStatus(req: AuthRequest, res: Response) {
    try {
      const orderId = parseInt(req.params.id);
      const waiterId = req.user!.id;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json(errorResponse('Status is required'));
      }

      const order = await orderService.updateOrderStatus(orderId, status, waiterId);
      res.json(successResponse(order, 'Order status updated'));
    } catch (error: any) {
      res.status(400).json(errorResponse(error.message));
    }
  }

  async getMyOrders(req: AuthRequest, res: Response) {
    try {
      const waiterId = req.user!.id;
      const orders = await orderService.getWaiterOrders(waiterId);
      res.json(successResponse(orders));
    } catch (error: any) {
      res.status(500).json(errorResponse(error.message));
    }
  }
}
