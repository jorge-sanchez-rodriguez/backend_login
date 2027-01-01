import Router from 'express';
import userProfileController from '../controllers/userProfile.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import avatarMiddleware from '../middlewares/avatar.middleware.js';

const userProfileRouter = Router();

userProfileRouter.use(authMiddleware);

userProfileRouter.post('/', avatarMiddleware, userProfileController.create);
userProfileRouter.get('/', userProfileController.list);
userProfileRouter.get('/:id/avatar', userProfileController.getAvatar);
userProfileRouter.get('/:id', userProfileController.getById);
userProfileRouter.patch('/:id', userProfileController.update);
userProfileRouter.delete('/:id', userProfileController.remove);

export default userProfileRouter;
