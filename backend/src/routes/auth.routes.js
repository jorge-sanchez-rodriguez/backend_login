import Router from 'express';
const authRouter = Router();

import authController from '../controllers/auth.controller.js';

authRouter.post('/register', authController.register);
authRouter.post('/login', authController.login);


export default authRouter;