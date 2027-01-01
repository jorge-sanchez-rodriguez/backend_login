import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
    street: { type: String, trim: true, maxlength: 200 },
    city: { type: String, trim: true, maxlength: 100 },
    postalCode: { type: String, trim: true, maxlength: 20 },
    country: { type: String, trim: true, maxlength: 100 },
}, { _id: false });

const userprofileSchema = new mongoose.Schema({
    auth: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: [true, "La cuenta es obligatoria"],
        unique: true,
    },
    name: { type: String, required: [true, "El nombre es obligatorio"], trim: true, maxlength: 100 },
    surname: { type: String, required: [true, "Los apellidos son obligatorios"], trim: true, maxlength: 150 },
    phone: {
        type: String,
        trim: true,
        validate: {
            validator: (value) => value == null || /^\+[1-9]\d{1,14}$/.test(value),
            message: "El telefono debe usar el formato internacional, por ejemplo +34612345678",
        },
    },
    birthDate: {
        type: Date,
        required: [true, "La fecha de nacimiento es obligatoria"],
        validate: {
            validator: (value) => value <= new Date(),
            message: "La fecha de nacimiento no puede ser futura",
        },
    },
    address: { type: addressSchema },
    avatar: {
        type: String,
        trim: true,
        maxlength: 2048,
        validate: {
            validator: (value) => value == null ||
                (URL.canParse(value) && ["http:", "https:"].includes(new URL(value).protocol)),
            message: "El avatar debe ser una URL HTTP o HTTPS valida",
        },
    },
    avatarImage: {
        type: new mongoose.Schema({
            data: { type: Buffer, required: true },
            contentType: { type: String, required: true, enum: ["image/jpeg", "image/png", "image/webp"] },
        }, { _id: false }),
        select: false,
    },
    salary: {
        type: Number,
        required: [true, "El sueldo es obligatorio"],
        min: [0, "El sueldo no puede ser negativo"],
    },
}, {
    timestamps: true,
    toJSON: {
        transform: (_doc, result) => {
            delete result.avatarImage;
            return result;
        },
    },
});

export const UserProfile = mongoose.model("UserProfile", userprofileSchema);