import userProfileService, {
    InvalidProfileError,
    ProfileNotFoundError,
    ProfileAccountNotFoundError,
    ProfileAlreadyExistsError,
    ProfileForbiddenError,
} from '../services/userProfile.service.js';

const handleError = (res, error) => {
    if (error instanceof InvalidProfileError) {
        return res.status(400).json({ message: error.message });
    }
    if (error instanceof ProfileNotFoundError || error instanceof ProfileAccountNotFoundError) {
        return res.status(404).json({ message: error.message });
    }
    if (error instanceof ProfileAlreadyExistsError) {
        return res.status(409).json({ message: error.message });
    }
    if (error instanceof ProfileForbiddenError) {
        return res.status(403).json({ message: error.message });
    }
    console.error('Error al gestionar perfiles:', error.name);
    return res.status(500).json({ message: 'Error al gestionar perfiles' });
};

const create = async (req, res) => {
    try {
        const profile = await userProfileService.create(req.body, req.auth, req.avatarImage);
        return res.status(201).json({ profile });
    } catch (error) {
        return handleError(res, error);
    }
};

const getAvatar = async (req, res) => {
    try {
        const avatar = await userProfileService.getAvatar(req.params.id, req.auth);
        res.set('Cache-Control', 'private, no-store');
        res.set('X-Content-Type-Options', 'nosniff');
        return res.type(avatar.contentType).send(avatar.data);
    } catch (error) {
        return handleError(res, error);
    }
};

const list = async (req, res) => {
    try {
        const profiles = await userProfileService.list(req.auth);
        return res.status(200).json({ profiles });
    } catch (error) {
        return handleError(res, error);
    }
};

const getById = async (req, res) => {
    try {
        const profile = await userProfileService.getById(req.params.id, req.auth);
        return res.status(200).json({ profile });
    } catch (error) {
        return handleError(res, error);
    }
};

const update = async (req, res) => {
    try {
        const profile = await userProfileService.update(req.params.id, req.body, req.auth);
        return res.status(200).json({ profile });
    } catch (error) {
        return handleError(res, error);
    }
};

const remove = async (req, res) => {
    try {
        await userProfileService.remove(req.params.id, req.auth);
        return res.status(204).end();
    } catch (error) {
        return handleError(res, error);
    }
};

export default { create, list, getById, getAvatar, update, remove };
