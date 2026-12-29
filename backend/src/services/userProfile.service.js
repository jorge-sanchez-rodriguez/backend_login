import mongoose from 'mongoose';
import { Auth } from '../models/Auth.js';
import { UserProfile } from '../models/UserProfile.js';

export class InvalidProfileError extends Error {}
export class ProfileNotFoundError extends Error {}
export class ProfileAccountNotFoundError extends Error {}
export class ProfileAlreadyExistsError extends Error {}
export class ProfileForbiddenError extends Error {}

const profileFields = ['name', 'surname', 'phone', 'birthDate', 'address', 'avatar', 'salary'];
const addressFields = ['street', 'city', 'postalCode', 'country'];

const validateId = (id) => {
    if (typeof id !== 'string' || !mongoose.isObjectIdOrHexString(id)) {
        throw new InvalidProfileError('Identificador no válido');
    }
};

const validateInput = (data, creating) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new InvalidProfileError('Los datos del perfil deben ser un objeto');
    }

    const allowedFields = creating ? ['auth', ...profileFields] : profileFields;
    const fields = Object.keys(data);
    if (fields.length === 0 || fields.some((field) => !allowedFields.includes(field))) {
        throw new InvalidProfileError('Los datos contienen campos no válidos');
    }

    for (const field of fields) {
        const value = data[field];
        if (field === 'address') {
            if (value !== null && (typeof value !== 'object' || Array.isArray(value))) {
                throw new InvalidProfileError('La dirección debe ser un objeto');
            }
            if (value !== null && Object.entries(value).some(([key, part]) =>
                !addressFields.includes(key) || (part !== null && typeof part !== 'string'))) {
                throw new InvalidProfileError('Los campos de la dirección no son válidos');
            }
        } else if (field === 'salary') {
            if (value !== null && typeof value !== 'number') {
                throw new InvalidProfileError('El sueldo debe ser un número');
            }
        } else if (value !== null && typeof value !== 'string') {
            throw new InvalidProfileError(`El campo ${field} debe ser una cadena de texto`);
        }
    }
};

const saveProfile = async (profile) => {
    try {
        await profile.save();
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            throw new InvalidProfileError(`Campos no válidos: ${Object.keys(error.errors).join(', ')}`);
        }
        if (error.code === 11000 && error.keyPattern?.auth) {
            throw new ProfileAlreadyExistsError('La cuenta ya tiene un perfil');
        }
        throw error;
    }
    return profile;
};

const create = async (data, actor) => {
    validateInput(data, true);
    const profile = new UserProfile(data);
    try {
        await profile.validate();
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            throw new InvalidProfileError(`Campos no válidos: ${Object.keys(error.errors).join(', ')}`);
        }
        throw error;
    }
    if (String(profile.auth) !== actor.id) {
        throw new ProfileForbiddenError('No puedes crear un perfil para otra cuenta');
    }
    if (!await Auth.exists({ _id: profile.auth })) {
        throw new ProfileAccountNotFoundError('La cuenta no existe');
    }
    return saveProfile(profile);
};

const profileFilter = (actor) => ({ auth: actor.id });

const list = async (actor) => UserProfile.find(profileFilter(actor));

const getById = async (id, actor) => {
    validateId(id);
    const profile = await UserProfile.findOne({ _id: id, ...profileFilter(actor) });
    if (!profile) {
        throw new ProfileNotFoundError('Perfil no encontrado');
    }
    return profile;
};

const update = async (id, data, actor) => {
    validateInput(data, false);
    const profile = await getById(id, actor);

    for (const [field, value] of Object.entries(data)) {
        if (field === 'address' && value !== null) {
            for (const [part, partValue] of Object.entries(value)) {
                profile.set(`address.${part}`, partValue);
            }
        } else {
            profile.set(field, value);
        }
    }

    return saveProfile(profile);
};

const remove = async (id, actor) => {
    validateId(id);
    const profile = await UserProfile.findOneAndDelete({ _id: id, ...profileFilter(actor) });
    if (!profile) {
        throw new ProfileNotFoundError('Perfil no encontrado');
    }
};

export default { create, list, getById, update, remove };
