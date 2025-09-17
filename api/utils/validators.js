// Validation utility functions

class Validators {
  // Email validation
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Password validation
  static isValidPassword(password) {
    return password && password.length >= 6;
  }

  // Username validation
  static isValidUsername(username) {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
  }

  // Phone number validation
  static isValidPhone(phone) {
    if (!phone) return true; // Phone is optional
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/\s+/g, ''));
  }

  // Name validation
  static isValidName(name) {
    return name && name.trim().length >= 2 && name.trim().length <= 50;
  }

  // Required fields validation
  static validateRequiredFields(data, requiredFields) {
    const missing = [];

    for (const field of requiredFields) {
      if (!data[field] || (typeof data[field] === 'string' && !data[field].trim())) {
        missing.push(field);
      }
    }

    return {
      isValid: missing.length === 0,
      missingFields: missing
    };
  }

  // Date validation
  static isValidDate(dateString) {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  }

  // Future date validation
  static isFutureDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    return date > now;
  }

  // Date range validation
  static isValidDateRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return start <= end;
  }

  // Sanitize input
  static sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    return input.trim().replace(/[<>]/g, '');
  }

  // Validate registration data
  static validateRegistrationData(data) {
    const errors = [];

    if (!this.isValidName(data.firstName)) {
      errors.push('First name must be between 2 and 50 characters');
    }

    if (!this.isValidName(data.lastName)) {
      errors.push('Last name must be between 2 and 50 characters');
    }

    if (!this.isValidEmail(data.email)) {
      errors.push('Please provide a valid email address');
    }

    if (!this.isValidUsername(data.username)) {
      errors.push('Username must be 3-20 characters and contain only letters, numbers, and underscores');
    }

    if (!this.isValidPassword(data.password)) {
      errors.push('Password must be at least 6 characters long');
    }

    if (!this.isValidPhone(data.phone)) {
      errors.push('Please provide a valid phone number');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Validate employee data
  static validateEmployeeData(data) {
    const errors = [];

    if (!this.isValidName(data.name)) {
      errors.push('Name must be between 2 and 50 characters');
    }

    if (!data.position || !data.position.trim()) {
      errors.push('Position is required');
    }

    if (!data.company || !data.company.trim()) {
      errors.push('Company is required');
    }

    if (!this.isValidEmail(data.email)) {
      errors.push('Please provide a valid email address');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

module.exports = Validators;