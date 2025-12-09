import { Router } from 'express';
import { TableController } from './table.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();
const tableController = new TableController();

router.get('/', authMiddleware, (req, res) => tableController.getAllTables(req, res));
router.get('/my-tables', authMiddleware, (req, res) => tableController.getMyTables(req, res));
router.get('/:id', authMiddleware, (req, res) => tableController.getTableById(req, res));
router.post('/:id/assign', authMiddleware, (req, res) => tableController.assignTable(req, res));
router.delete('/:id/unassign', authMiddleware, (req, res) => tableController.unassignTable(req, res));

export default router;
