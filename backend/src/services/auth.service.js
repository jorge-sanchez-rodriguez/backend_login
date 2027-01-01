import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Auth } from '../models/Auth.js';

export class InvalidRegistrationError extends Error { }
export class EmailAlreadyRegisteredError extends Error { }
export class InvalidCredentialsError extends Error { }
export class InvalidLoginError extends Error { }



/* 
const validateAuthData = async (data, ErrorType, invalidDataMessage) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new ErrorType(invalidDataMessage);
    }

    const { email, password } = data;
    if ((email != null && typeof email !== 'string') ||
        (password != null && typeof password !== 'string')) {
        throw new ErrorType('El correo electrónico y la contraseña deben ser cadenas de texto');
    }
    // Crea un documento en memoria, NO lo guarda en MongoDB.
    const user = new Auth({ email, password });
    try {
        await user.validate();
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            throw new ErrorType(`Campos no válidos: ${Object.keys(error.errors).join(', ')}`);
        }
        throw error;
    }

    return user;
}; */

const register = async (data) => {
    // Alternativa: sustituir las validaciones y la creación de user; conservar password para bcrypt.
    // const user = await validateAuthData(data, InvalidRegistrationError, 'Los datos de registro deben ser un objeto');

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new InvalidRegistrationError('Los datos de registro deben ser un objeto');
    }

    const { email, password } = data;
    if ((email != null && typeof email !== 'string') ||
        (password != null && typeof password !== 'string')) {
        throw new InvalidRegistrationError('El correo electrónico y la contraseña deben ser cadenas de texto');
    }
    // Crea un documento en memoria, NO lo guarda en MongoDB.
    const user = new Auth({ email, password });
    try {
        // Valida el email y la contraseña, antes de consultar el correo y cifrar la contraseña, aplicamos las restricciones definidas en el modelo.
        await user.validate();

        if ([...password].length < 8 || !/\p{Lu}/u.test(password) || !/\p{Ll}/u.test(password) ||
            !/\p{Nd}/u.test(password) || !/[\p{P}\p{S}]/u.test(password)) {
            throw new InvalidRegistrationError('La contraseña debe incluir mayúscula, minúscula, dígito y carácter especial');
        }

        // Lo hacemos con Auth, ya que user.validate() no garantiza que el correo sea único, y Auth.exists() es más eficiente que findOne().
        if (await Auth.exists({ email: user.email })) {
            throw new EmailAlreadyRegisteredError('El correo electrónico ya está registrado');
        }

        user.password = await bcrypt.hash(password, 10);
        await user.save();
    } catch (error) {
        // Convierte los errores de validación de Mongoose en un error de registro con los campos afectados.
        if (error instanceof mongoose.Error.ValidationError) {
            throw new InvalidRegistrationError(`Campos no válidos: ${Object.keys(error.errors).join(', ')}`);
        }
        //Para los errores anteriores de validación, lanzamos un error de registro con el mensaje del error original.
        throw error;
    }

    return {
        id: user.id,
        email: user.email,
        role: user.role,
    };
};

const login = async (data) => {
    // Alternativa: sustituir las validaciones y la creación de user; conservar password para bcrypt.
    // const user = await validateAuthData(data, InvalidLoginError, 'Los datos de inicio de sesión deben ser un objeto');

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new InvalidLoginError('Los datos de inicio de sesión deben ser un objeto');
    }

    const { email, password } = data;
    if ((email != null && typeof email !== 'string') ||
        (password != null && typeof password !== 'string')) {
        throw new InvalidLoginError('El correo electrónico y la contraseña deben ser cadenas de texto');
    }

    const user = new Auth({ email, password });
    try {
        await user.validate();
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            throw new InvalidLoginError(`Campos no válidos: ${Object.keys(error.errors).join(', ')}`);
        }
        throw error;
    }

    const existingUser = await Auth.findOne({ email: user.email });

    if (!existingUser) {
        throw new InvalidCredentialsError('Correo no encontrado');
    }

    const isMatch = await bcrypt.compare(password, existingUser.password);

    if (!isMatch) {
        throw new InvalidCredentialsError('Contraseña incorrectos');
    }

    const result = await Auth.updateOne({ _id: existingUser._id }, { $inc: { loginCount: 1 } });
    if (result.matchedCount !== 1) {
        throw new Error('No se pudo actualizar el contador de inicios de sesión');
    }

    return {
        id: existingUser.id,
        email: existingUser.email,
        role: existingUser.role,
    };
};

export default { register, login };
