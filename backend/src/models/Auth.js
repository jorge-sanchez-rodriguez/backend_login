import mongoose from 'mongoose';
const authSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'El correo electrónico es obligatorio'],
        unique: true,
        trim: true,
        maxlength: [254, 'El correo electrónico no puede superar los 254 caracteres'],
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El correo electrónico no tiene un formato válido'],
    },
    password: {
        type: String,
        required: [true, 'La contraseña es obligatoria'],
        minlength: [8, 'La contraseña debe tener al menos 8 caracteres'],
        validate: {
            validator: (password) => Buffer.byteLength(password, 'utf8') <= 72,
            message: 'La contraseña no puede superar los 72 bytes',
        },
    },
    role: {
        type: String,
        required: [true, 'El rol es obligatorio'],
        enum: { values: ['user', 'admin'], message: 'El rol debe ser user o admin' },
        default: 'user',
    },
    loginCount: {
        type: Number,
        default: 0,
    },
    lastLogin: {
        type: Date,
        default: null,
    }
}, { timestamps: true });

export const Auth = mongoose.model("Auth", authSchema);