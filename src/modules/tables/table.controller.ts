import { Request, Response } from 'express';
import { TableService } from './table.service';
import { successResponse, errorResponse } from '../../utils/response.util';

const tableService = new TableService();

interface AuthRequest extends Request {
  user?: {
    id: number;
    username: string;
    email: string;
    name: string;
  };
}

export class TableController {
  async getAllTables(req: Request, res: Response) {
    try {
      const floorId = req.query.floorId ? parseInt(req.query.floorId as string) : undefined;
      const tables = await tableService.getAllTables(floorId);
      res.json(successResponse(tables));
    } catch (error: any) {
      res.status(500).json(errorResponse(error.message));
    }
  }

  async getTableById(req: Request, res: Response) {
    try {
      const tableId = parseInt(req.params.id);
      const table = await tableService.getTableById(tableId);
      res.json(successResponse(table));
    } catch (error: any) {
      res.status(404).json(errorResponse(error.message));
    }
  }

  async assignTable(req: AuthRequest, res: Response) {
    try {
      const tableId = parseInt(req.params.id);
      const waiterId = req.user!.id;
      const table = await tableService.assignTable(tableId, waiterId);
      res.json(successResponse(table, 'Table assigned successfully'));
    } catch (error: any) {
      res.status(400).json(errorResponse(error.message));
    }
  }

  async unassignTable(req: AuthRequest, res: Response) {
    try {
      const tableId = parseInt(req.params.id);
      const waiterId = req.user!.id;
      const table = await tableService.unassignTable(tableId, waiterId);
      res.json(successResponse(table, 'Table unassigned successfully'));
    } catch (error: any) {
      res.status(400).json(errorResponse(error.message));
    }
  }

  async getMyTables(req: AuthRequest, res: Response) {
    try {
      const waiterId = req.user!.id;
      const tables = await tableService.getWaiterTables(waiterId);
      res.json(successResponse(tables));
    } catch (error: any) {
      res.status(500).json(errorResponse(error.message));
    }
  }
}
