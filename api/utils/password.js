// one place for the rules so register, reset, accept-invite and the profile page
// can't drift apart.

const PASSWORD_MIN_LENGTH = 8;

// bcrypt ignores anything past 72 bytes, and a huge string just burns cpu here
const PASSWORD_MAX_LENGTH = 72;

// returns an error message, or null when the password is fine
function checkPassword(password) {
  if (typeof password !== 'string') {
    return 'Password is required';
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer`;
  }
  // no symbol rules on purpose, length helps and symbols just get you Passw0rd!
  return null;
}

module.exports = { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH, checkPassword };
