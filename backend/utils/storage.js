const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { getCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const UPLOAD_ROOT = path.join(__dirname, '..', 'uploads');

// Identify the real image type from the file's first bytes (never trust the client's mimetype/extension).
function detectImageType(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

const safeFolder = (folder) => String(folder || 'misc').replace(/[^a-z0-9-_]/gi, '');

function uploadToCloudinary(buffer, folder) {
  const cloudinary = getCloudinary();
  const base = process.env.CLOUDINARY_FOLDER || 'the-friends-store';
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${base}/${safeFolder(folder)}`,
        resource_type: 'image',
        transformation: [{ width: 1600, height: 1600, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }],
      },
      (err, result) => (err ? reject(err) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });
}

async function saveLocally(buffer, ext, folder) {
  const dir = path.join(UPLOAD_ROOT, safeFolder(folder));
  await fs.promises.mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  await fs.promises.writeFile(path.join(dir, name), buffer);
  return `/uploads/${safeFolder(folder)}/${name}`;
}

/** Saves one multer (memory storage) file and returns its public URL/path. */
async function saveImage(file, folder = 'products') {
  const ext = detectImageType(file.buffer);
  if (!ext) {
    const err = new Error('Only JPG, PNG or WebP images are allowed.');
    err.statusCode = 400;
    throw err;
  }
  if (isCloudinaryConfigured()) return uploadToCloudinary(file.buffer, folder);
  return saveLocally(file.buffer, ext, folder);
}

/** Best-effort removal of an image we previously stored. Never throws. */
async function removeImage(url) {
  if (!url || typeof url !== 'string') return;
  try {
    if (url.includes('res.cloudinary.com') && isCloudinaryConfigured()) {
      const match = url.match(/\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?(.+?)\.[a-z0-9]+$/i);
      if (match) await getCloudinary().uploader.destroy(match[1]);
      return;
    }
    // Local files (but never the bundled demo images in /uploads/seed)
    if (url.startsWith('/uploads/') && !url.startsWith('/uploads/seed/')) {
      const target = path.resolve(UPLOAD_ROOT, url.replace('/uploads/', ''));
      if (target.startsWith(UPLOAD_ROOT + path.sep)) await fs.promises.unlink(target);
    }
  } catch (_) {
    /* ignore – stale files are harmless */
  }
}

module.exports = { saveImage, removeImage, detectImageType, UPLOAD_ROOT };
