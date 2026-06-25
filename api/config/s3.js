// handles uploading employee photos, deleting them, and building the URL the

const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const crypto = require('crypto');
const path = require('path');

const REGION = process.env.AWS_REGION;
const BUCKET = process.env.S3_BUCKET;
const CLOUDFRONT_BASE = process.env.CLOUDFRONT_BASE;

const s3 = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

// build the URL we hand back to the frontend.
// prefer CloudFront if it's set, otherwise fall back to the plain S3 url.
function buildUrl(key) {
  if (CLOUDFRONT_BASE) {
    return `${CLOUDFRONT_BASE.replace(/\/$/, '')}/${key}`;
  }
  return `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
}

// upload a file buffer to S3 and return its public URL.
// suffix so two people uploading "photo.jpg" don't overwrite each other.
async function uploadImage(buffer, originalName, mimetype) {
  const ext = path.extname(originalName); // keeps .jpg / .png etc
  const key = `employees/${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;

  await s3.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: buffer,
    ContentType: mimetype
  }));

  return { key, url: buildUrl(key) };
}

// pull the S3 key back out of a stored URL so we know what to delete.
// works for both CloudFront and raw S3 urls since the key is just the path.
function keyFromUrl(url) {
  try {
    return new URL(url).pathname.replace(/^\/+/, '');
  } catch {
    return null;
  }
}

// delete a file from S3. used when an employee is removed or swaps their photo.
async function deleteImage(url) {
  const key = keyFromUrl(url);
  if (!key) return;

  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

module.exports = { uploadImage, deleteImage, buildUrl };
