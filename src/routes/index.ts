import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import tableRoutes from '../modules/tables/table.routes';
import orderRoutes from '../modules/orders/order.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tables', tableRoutes);
router.use('/orders', orderRoutes);

export default router;
