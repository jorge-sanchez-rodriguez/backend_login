import Router from 'express';
import userProfileController from '../controllers/userProfile.controller.js';

const userProfileRouter = Router();

userProfileRouter.use((req, res, next) => {
    if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ message: 'El CRUD de perfiles solo está disponible en desarrollo' });
    }
    next();
});

userProfileRouter.post('/', userProfileController.create);
userProfileRouter.get('/', userProfileController.list);
userProfileRouter.get('/:id', userProfileController.getById);
userProfileRouter.patch('/:id', userProfileController.update);
userProfileRouter.delete('/:id', userProfileController.remove);

export default userProfileRouter;
