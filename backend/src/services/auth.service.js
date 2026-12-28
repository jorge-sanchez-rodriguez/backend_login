import bcrypt from 'bcryptjs';
import { User } from '../models/Users.js';

const register = async ({ email, password }) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashedPassword });

    return {
        id: user.id,
        email: user.email,
        role: user.role,
    };
};

export default { register };
