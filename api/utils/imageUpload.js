// shared upload rules for company logos and employee photos.
// the content type and filename come from the client, so HTML labelled image/png
// would get served back as a page. sniff the bytes and name the file ourselves.

const crypto = require('crypto');
const multer = require('multer');

// magic bytes for the formats we accept, and the extension each one gets
const SIGNATURES = [
  { ext: '.png', mime: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { ext: '.jpg', mime: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
  { ext: '.gif', mime: 'image/gif', bytes: [0x47, 0x49, 0x46, 0x38] },
  { ext: '.bmp', mime: 'image/bmp', bytes: [0x42, 0x4d] }
];

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

// no svg. its xml, it can carry a <script> tag, and browsers run it.
const ALLOWED_DECLARED_TYPES = new Set([
  'image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp', 'image/webp'
]);

function startsWith(buffer, bytes) {
  if (buffer.length < bytes.length) return false;
  return bytes.every((byte, i) => buffer[i] === byte);
}

// webp is RIFF....WEBP, so bytes 8-11 matter too
function isWebp(buffer) {
  return buffer.length >= 12 &&
    startsWith(buffer, [0x52, 0x49, 0x46, 0x46]) &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP';
}

// returns { ext, mime } for a real image, or null when the bytes say otherwise
function detectImage(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (isWebp(buffer)) return { ext: '.webp', mime: 'image/webp' };
  return SIGNATURES.find((sig) => startsWith(buffer, sig.bytes)) || null;
}

// our own name, so nothing the client sent lands on disk
function safeFileName(ext) {
  return `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
}

// memory, not disk, so nothing gets written before detectImage looks at the bytes
function imageUploadMiddleware() {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 30 },
    fileFilter: (req, file, cb) => {
      // cheap first pass, detectImage on the bytes is the real check
      if (!ALLOWED_DECLARED_TYPES.has(String(file.mimetype).toLowerCase())) {
        return cb(new Error('Only PNG, JPEG, GIF, BMP or WebP images are allowed'));
      }
      cb(null, true);
    }
  });
}

module.exports = {
  MAX_UPLOAD_BYTES,
  detectImage,
  safeFileName,
  imageUploadMiddleware
};
