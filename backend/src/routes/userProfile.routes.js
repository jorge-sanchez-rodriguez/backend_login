import Router from 'express';
import userProfileController from '../controllers/userProfile.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';

const userProfileRouter = Router();

userProfileRouter.use(authMiddleware);

userProfileRouter.post('/', userProfileController.create);
userProfileRouter.get('/', userProfileController.list);
userProfileRouter.get('/:id', userProfileController.getById);
userProfileRouter.patch('/:id', userProfileController.update);
userProfileRouter.delete('/:id', userProfileController.remove);

export default userProfileRouter;
