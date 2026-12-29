
import Router from 'express';
const router = Router();;

// Routers
import authRouter from './auth.routes.js';
import userProfileRouter from './userProfile.routes.js';


router.use('/auth', authRouter);
router.use('/users', userProfileRouter);


export default router;