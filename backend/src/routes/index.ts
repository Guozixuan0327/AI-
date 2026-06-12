import { Router } from 'express';
import chatRoutes from './chat.routes';
import mediaRoutes from './media.routes';

const router = Router();

router.use('/chat', chatRoutes);
router.use('/media', mediaRoutes);

export default router;
