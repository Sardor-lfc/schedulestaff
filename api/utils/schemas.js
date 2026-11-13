const { z } = require('zod');

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const time = z.string().regex(/^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, 'must be a time like 09:30');
const date = z.string().regex(DATE_PATTERN, 'must be a date like 2026-01-31');
const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'is not a valid id');

module.exports = { DATE_PATTERN, time, date, objectId };
