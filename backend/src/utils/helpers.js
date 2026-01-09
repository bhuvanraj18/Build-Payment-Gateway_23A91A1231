const crypto = require('crypto');

// ID Generation
const generateId = (prefix) => {
    // exact 16 alphanumeric chars
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 16; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `${prefix}${result}`;
};

// VPA Validation
const validateVPA = (vpa) => {
    const vpaRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
    return vpaRegex.test(vpa);
};

// Luhn Algorithm
const validateLuhn = (cardNumber) => {
    const sanitized = cardNumber.replace(/[\s-]/g, '');
    if (!/^\d{13,19}$/.test(sanitized)) return false;

    let sum = 0;
    let shouldDouble = false;
    // loop from right to left
    for (let i = sanitized.length - 1; i >= 0; i--) {
        let digit = parseInt(sanitized.charAt(i));

        if (shouldDouble) {
            if ((digit *= 2) > 9) digit -= 9;
        }

        sum += digit;
        shouldDouble = !shouldDouble;
    }
    return (sum % 10) === 0;
};

// Card Network Detection
const getCardNetwork = (cardNumber) => {
    const sanitized = cardNumber.replace(/[\s-]/g, '');

    if (/^4/.test(sanitized)) return 'visa';
    if (/^5[1-5]/.test(sanitized)) return 'mastercard';
    if (/^3[47]/.test(sanitized)) return 'amex';
    if (/^60|^65|^8[1-9]/.test(sanitized)) return 'rupay'; // 81-89 range check simplified

    return 'unknown';
};

// Expiry Validation
const validateExpiry = (month, year) => {
    const current = new Date();
    const currentYear = current.getFullYear();
    const currentMonth = current.getMonth() + 1;

    let expYear = parseInt(year);
    const expMonth = parseInt(month);

    if (expMonth < 1 || expMonth > 12) return false;

    // Handle 2-digit year
    if (pathLength(year) === 2) {
        expYear += 2000;
    }
    // If year is string "25", parseInt is 25. length check needed?
    // User input might be int or string.
    // safer:
    if (expYear < 100) expYear += 2000;

    if (expYear < currentYear) return false;
    if (expYear === currentYear && expMonth < currentMonth) return false;

    return true;
};

function pathLength(val) {
    return val.toString().length;
}

module.exports = {
    generateId,
    validateVPA,
    validateLuhn,
    getCardNetwork,
    validateExpiry,
};
