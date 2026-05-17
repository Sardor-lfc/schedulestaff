const DAY_MS = 24 * 60 * 60 * 1000;
const EXPIRING_WINDOW_MS = 30 * DAY_MS;

export type ExpiryStatus = 'expired' | 'expiring' | 'ok';

export const getExpiryStatus = (expiryDate?: Date): ExpiryStatus => {
  if (!expiryDate) return 'ok';
  const expiry = new Date(expiryDate).getTime();
  const now = Date.now();
  if (now > expiry) return 'expired';
  if (expiry <= now + EXPIRING_WINDOW_MS) return 'expiring';
  return 'ok';
};

export const formatDocumentDate = (date: Date) => new Date(date).toLocaleDateString();

const DOC_TYPES: Record<string, { icon: string; color: string }> = {
  'Contract':    { icon: '📄', color: 'bg-blue-100 text-blue-800' },
  'ID Copy':     { icon: '🆔', color: 'bg-green-100 text-green-800' },
  'Resume':      { icon: '📋', color: 'bg-purple-100 text-purple-800' },
  'Certificate': { icon: '🏆', color: 'bg-yellow-100 text-yellow-800' },
};

export const getDocType = (type: string) =>
  DOC_TYPES[type] || { icon: '📁', color: 'bg-gray-100 text-gray-800' };
