import { Router } from 'express';
import { OrderController } from './order.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();
const orderController = new OrderController();

router.post('/', authMiddleware, (req, res) => orderController.createOrder(req, res));
router.get('/my-orders', authMiddleware, (req, res) => orderController.getMyOrders(req, res));
router.get('/:id', authMiddleware, (req, res) => orderController.getOrderById(req, res));
router.patch('/:id/status', authMiddleware, (req, res) => orderController.updateOrderStatus(req, res));

export default router;
