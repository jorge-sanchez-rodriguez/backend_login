
import authService from '../services/auth.service.js';

const register = async (req, res) => {
    try {
        const createdUser = await authService.register(req.body);
        res.status(201).json({ message: 'User created successfully', user: createdUser });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ message: 'Error creating user' });
    }
};

const login = (req, res) => {

};


export default { register, login };