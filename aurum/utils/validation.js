/* ============================================================
   AURUM — Validation Utilities
   Objects of Enduring Desire
   
   Non-invasive validation helper functions.
   Import and use as needed in the application.
   ============================================================ */

'use strict';

/**
 * Validation utility module for input validation and data sanitization.
 * @namespace Validation
 */
const Validation = (() => {
  
  /**
   * Validate email address format
   * @param {string} email - Email address to validate
   * @returns {boolean} True if valid email format
   */
  const isValidEmail = (email) => {
    if (!email || typeof email !== 'string') return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  /**
   * Validate that a value is a positive number
   * @param {number} value - Value to validate
   * @returns {boolean} True if valid positive number
   */
  const isPositiveNumber = (value) => {
    return typeof value === 'number' && !isNaN(value) && value > 0;
  };

  /**
   * Validate that a string is not empty or whitespace only
   * @param {string} value - String to validate
   * @returns {boolean} True if string has content
   */
  const isNotEmptyString = (value) => {
    return typeof value === 'string' && value.trim().length > 0;
  };

  /**
   * Validate URL format
   * @param {string} url - URL to validate
   * @returns {boolean} True if valid URL format
   */
  const isValidUrl = (url) => {
    if (!url || typeof url !== 'string') return false;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  /**
   * Validate product object structure
   * @param {Object} product - Product object to validate
   * @returns {Object} Validation result with isValid flag and errors array
   */
  const validateProduct = (product) => {
    const errors = [];
    
    if (!product || typeof product !== 'object') {
      return { isValid: false, errors: ['Product must be an object'] };
    }

    if (!isNotEmptyString(product.id)) {
      errors.push('Product ID is required');
    }

    if (!isNotEmptyString(product.name)) {
      errors.push('Product name is required');
    }

    if (!isNotEmptyString(product.category)) {
      errors.push('Product category is required');
    }

    if (!isPositiveNumber(product.price)) {
      errors.push('Product price must be a positive number');
    }

    if (product.originalPrice && !isPositiveNumber(product.originalPrice)) {
      errors.push('Original price must be a positive number');
    }

    if (product.img && !isValidUrl(product.img)) {
      errors.push('Product image must be a valid URL');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  };

  /**
   * Validate cart item structure
   * @param {Object} item - Cart item to validate
   * @returns {Object} Validation result with isValid flag and errors array
   */
  const validateCartItem = (item) => {
    const errors = [];
    
    if (!item || typeof item !== 'object') {
      return { isValid: false, errors: ['Cart item must be an object'] };
    }

    if (!isNotEmptyString(item.id)) {
      errors.push('Cart item ID is required');
    }

    if (!isPositiveNumber(item.qty)) {
      errors.push('Cart item quantity must be a positive number');
    }

    if (!isPositiveNumber(item.price)) {
      errors.push('Cart item price must be a positive number');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  };

  /**
   * Sanitize user input to prevent XSS
   * @param {string} input - Input string to sanitize
   * @returns {string} Sanitized string
   */
  const sanitizeInput = (input) => {
    if (typeof input !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  };

  /**
   * Validate form field based on type
   * @param {string} value - Field value
   * @param {string} type - Field type (email, text, number, url)
   * @param {boolean} [required=false] - Whether field is required
   * @returns {Object} Validation result
   */
  const validateField = (value, type, required = false) => {
    if (required && !isNotEmptyString(value)) {
      return { isValid: false, error: 'This field is required' };
    }

    if (!value && !required) {
      return { isValid: true, error: null };
    }

    switch (type) {
      case 'email':
        return isValidEmail(value) 
          ? { isValid: true, error: null }
          : { isValid: false, error: 'Please enter a valid email address' };
      case 'number':
        return isPositiveNumber(Number(value))
          ? { isValid: true, error: null }
          : { isValid: false, error: 'Please enter a valid positive number' };
      case 'url':
        return isValidUrl(value)
          ? { isValid: true, error: null }
          : { isValid: false, error: 'Please enter a valid URL' };
      case 'text':
      default:
        return isNotEmptyString(value)
          ? { isValid: true, error: null }
          : { isValid: false, error: 'This field cannot be empty' };
    }
  };

  /**
   * Validate color hex code
   * @param {string} color - Color string to validate
   * @returns {boolean} True if valid hex color
   */
  const isValidHexColor = (color) => {
    if (!color || typeof color !== 'string') return false;
    const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexRegex.test(color);
  };

  return {
    isValidEmail,
    isPositiveNumber,
    isNotEmptyString,
    isValidUrl,
    validateProduct,
    validateCartItem,
    sanitizeInput,
    validateField,
    isValidHexColor
  };
})();

// Export for use in other modules (if using modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Validation;
}
