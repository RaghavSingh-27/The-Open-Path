import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { ALLOWED_IMAGE_MIME_TYPES, MAX_UPLOAD_BYTES } from '../config/constants.js';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

function ensureUploadDir() {
  if (!fs.existsSync(env.UPLOAD_DIR)) {
    fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    ensureUploadDir();
    cb(null, env.UPLOAD_DIR);
  },
  filename(_req, file, cb) {
    const ext = MIME_TO_EXT[file.mimetype] || '.bin';
    const randomName = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${ext}`;
    cb(null, randomName);
  },
});

function fileFilter(_req, file, cb) {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      new ApiError(
        400,
        'INVALID_FILE_TYPE',
        'Unsupported image type. Only JPEG, PNG, and WebP photographs are allowed.'
      )
    );
  }
  return cb(null, true);
}

export const uploadPhoto = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
});

/**
 * Inspect magic bytes of an uploaded file so spoofed Content-Type headers are rejected.
 */
export function verifyUploadedImageMagicBytes(filePath, declaredMime) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    if (bytesRead < 4) return false;

    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isPng =
      buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isWebp =
      bytesRead >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP';

    if (declaredMime === 'image/jpeg') return isJpeg;
    if (declaredMime === 'image/png') return isPng;
    if (declaredMime === 'image/webp') return isWebp;
    return isJpeg || isPng || isWebp;
  } finally {
    fs.closeSync(fd);
  }
}

export function removeUploadedFileSafe(filePath) {
  if (!filePath) return;
  try {
    const resolved = path.resolve(filePath);
    if (resolved.startsWith(env.UPLOAD_DIR) && fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  } catch {
    // Best-effort cleanup
  }
}
