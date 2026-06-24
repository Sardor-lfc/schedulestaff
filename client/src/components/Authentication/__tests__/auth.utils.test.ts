import {
  isValidEmail,
  isValidPassword,
  passwordsMatch,
  validateRequiredFields,
} from '../utils/auth.utils';



describe('auth.utils', () => {
  // Test 1
  it('accepts a properly formatted email', () => {
    expect(isValidEmail('john@example.com')).toBe(true);
  });

  // Test 2
  it('rejects an email that is missing the @ or domain', () => {
    expect(isValidEmail('john-at-example.com')).toBe(false);
    expect(isValidEmail('john@example')).toBe(false);
  });

  // Test 3
  // The rule is at least 6 characters, so 5 should fail and 6 should pass.
  it('requires the password to meet the minimum length', () => {
    expect(isValidPassword('12345')).toBe(false);
    expect(isValidPassword('123456')).toBe(true);
  });

  // Test 4
  it('only matches passwords that are exactly equal', () => {
    expect(passwordsMatch('hunter2', 'hunter2')).toBe(true);
    expect(passwordsMatch('hunter2', 'Hunter2')).toBe(false);
  });

  // Test 5
  // Returns false if any text field is blank (whitespace counts as blank).
  it('flags a form where a required field is empty', () => {
    expect(validateRequiredFields({ name: 'Sam', email: 'sam@example.com' })).toBe(true);
    expect(validateRequiredFields({ name: 'Sam', email: '   ' })).toBe(false);
  });
});
