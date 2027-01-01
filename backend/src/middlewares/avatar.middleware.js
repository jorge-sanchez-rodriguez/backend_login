import multer from 'multer';
import { fileTypeFromBuffer } from 'file-type';

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 1024 * 1024, files: 1, fields: 1, fieldSize: 16 * 1024 },
}).single('avatar');

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export default (req, res, next) => {
    if (!req.is('multipart/form-data')) return next();

    upload(req, res, async (error) => {
        if (error) {
            if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).json({ message: 'El avatar no puede superar 1 MB' });
            }
            if (!(error instanceof multer.MulterError)) {
                console.error('Error al procesar el avatar:', error.message);
            }
            return res.status(400).json({ message: 'No se pudo procesar el archivo del avatar' });
        }
        if (!req.file || typeof req.body.profile !== 'string') {
            return res.status(400).json({ message: 'Faltan el avatar o los datos del perfil' });
        }

        let profile;
        try {
            profile = JSON.parse(req.body.profile);
        } catch {
            return res.status(400).json({ message: 'Los datos del perfil no son JSON válido' });
        }

        let type;
        try {
            type = await fileTypeFromBuffer(req.file.buffer);
        } catch {
            return res.status(400).json({ message: 'El archivo del avatar no es una imagen válida' });
        }
        if (!type || !allowedTypes.has(type.mime)) {
            return res.status(400).json({ message: 'El avatar debe ser JPEG, PNG o WebP' });
        }
        req.body = profile;
        req.avatarImage = { data: req.file.buffer, contentType: type.mime };
        return next();
    });
};
