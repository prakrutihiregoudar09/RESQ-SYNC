import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { AppError } from '../utils/AppError.js';

const uploadsDirectory = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDirectory)) {
  fs.mkdirSync(uploadsDirectory, { recursive: true });
}

const ALLOWED_MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, uploadsDirectory);
  },
  filename(_req, file, cb) {
    const ext = ALLOWED_MIME_TO_EXT[file.mimetype] || '.jpg';
    const uniqueName = `incident-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, uniqueName);
  },
});

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TO_EXT[file.mimetype]) {
    return cb(
      new AppError(
        'Invalid file type. Only JPEG, PNG, and WEBP image uploads are allowed.',
        400,
      ),
    );
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max per image
    files: 5, // Maximum 5 photos per incident upload
  },
});

export const uploadIncidentPhotos = upload.array('photos', 5);
