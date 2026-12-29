
import authService, { EmailAlreadyRegisteredError, InvalidRegistrationError, InvalidCredentialsError, InvalidLoginError } from '../services/auth.service.js';

import jwt from 'jsonwebtoken';

const register = async (req, res) => {
    try {
        const createdUser = await authService.register(req.body);
        res.status(201).json({ message: 'User created successfully', user: createdUser });
    } catch (error) {
        if (error instanceof InvalidRegistrationError) {
            return res.status(400).json({ message: error.message });
        }
        if (error instanceof EmailAlreadyRegisteredError || (error.code === 11000 && error.keyPattern?.email)) {
            return res.status(409).json({ message: 'El correo electrónico ya está registrado' });
        }
        console.error('Error al crear el usuario:', error);
        res.status(500).json({ message: 'Error al crear el usuario' });
    }
};

const login = async (req, res) => {
    try {
        const loggedUser = await authService.login(req.body);

        const token = jwt.sign(
            {},
            process.env.JWT_SECRET,
            {
                subject: loggedUser.id,
                expiresIn: '15m',
                algorithm: 'HS256'
            }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV !== 'development',
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000
        });


        res.status(200).json({ message: 'User logged in successfully', user: loggedUser });
    } catch (error) {
        if (error instanceof InvalidLoginError) {
            return res.status(400).json({ message: error.message });
        }
        if (error instanceof InvalidCredentialsError) {
            console.error('Error al iniciar sesión:', error);
            return res.status(401).json({ message: 'Credenciales incorrectas' });
        }
        console.error('Error al iniciar sesión:', error);
        res.status(500).json({ message: 'Error al iniciar sesión' });
    }
};


export default { register, login };