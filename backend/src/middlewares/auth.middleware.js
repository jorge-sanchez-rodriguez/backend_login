import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const authMiddleware = (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: 'Token no proporcionado' });
    }

    if (!process.env.JWT_SECRET) {
        console.error('Falta la variable JWT_SECRET');
        return res.status(500).json({ message: 'Error interno del servidor' });
    }

    let payload;

    try {
        payload = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({ message: 'Token inválido o caducado' });
        }

        console.error('Error al verificar el token:', error);
        return res.status(500).json({ message: 'Error interno del servidor' });
    }

    if (typeof payload !== 'object' || payload === null ||
        typeof payload.sub !== 'string' || !mongoose.isObjectIdOrHexString(payload.sub) ||
        typeof payload.exp !== 'number') {
        return res.status(401).json({ message: 'Token inválido' });
    }

    req.auth = { id: new mongoose.Types.ObjectId(payload.sub).toHexString() };
    return next();
};

export default authMiddleware;