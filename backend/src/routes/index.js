
import Router from 'express';
const router = Router();;

// Routers
import authRouter from './auth.routes.js';


router.use('/auth', authRouter);


export default router;