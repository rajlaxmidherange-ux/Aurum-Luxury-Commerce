/* ============================================================
   AURUM — Error Handler Utilities
   Objects of Enduring Desire
   
   Non-invasive error handling wrapper functions.
   Import and use as needed in the application.
   ============================================================ */

'use strict';

/**
 * Error handling utility module for graceful error management.
 * @namespace ErrorHandler
 */
const ErrorHandler = (() => {
  
  /**
   * Log error to console with optional context
   * @param {Error|string} error - Error object or message
   * @param {Object} [context] - Additional context information
   */
  const logError = (error, context = {}) => {
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : error;
    const errorStack = error instanceof Error ? error.stack : null;
    
    console.error(`[${timestamp}] AURUM Error:`, {
      message: errorMessage,
      stack: errorStack,
      context
    });
  };

  /**
   * Wrap a function with try-catch error handling
   * @param {Function} fn - Function to wrap
   * @param {Function} [onError] - Error callback function
   * @returns {Function} Wrapped function with error handling
   */
  const withErrorHandling = (fn, onError) => {
    return (...args) => {
      try {
        const result = fn(...args);
        // Handle async functions
        if (result && typeof result.catch === 'function') {
          return result.catch(error => {
            logError(error, { function: fn.name, args });
            if (onError) onError(error);
            return null;
          });
        }
        return result;
      } catch (error) {
        logError(error, { function: fn.name, args });
        if (onError) onError(error);
        return null;
      }
    };
  };

  /**
   * Execute async function with error handling
   * @param {Function} fn - Async function to execute
   * @param {Object} [context] - Context for error logging
   * @returns {Promise} Promise that resolves or handles error
   */
  const safeAsync = async (fn, context = {}) => {
    try {
      return await fn();
    } catch (error) {
      logError(error, context);
      return null;
    }
  };

  /**
   * Get user-friendly error message
   * @param {Error|string} error - Error object or message
   * @returns {string} User-friendly error message
   */
  const getUserMessage = (error) => {
    const message = error instanceof Error ? error.message : error;
    
    // Map common errors to user-friendly messages
    const errorMap = {
      'NetworkError': 'Unable to connect. Please check your internet connection.',
      'TypeError': 'An unexpected error occurred. Please try again.',
      'SyntaxError': 'Invalid data format. Please refresh the page.',
      'localStorage': 'Unable to save your data. Please check your browser settings.',
      'quota': 'Storage is full. Please clear some data or try a different browser.',
    };

    for (const [key, userMessage] of Object.entries(errorMap)) {
      if (message.includes(key)) {
        return userMessage;
      }
    }

    return 'Something went wrong. Please try again.';
  };

  /**
   * Show error toast to user
   * @param {Error|string} error - Error object or message
   * @param {Function} [showToastFn] - Toast notification function
   */
  const showErrorToast = (error, showToastFn) => {
    const userMessage = getUserMessage(error);
    if (showToastFn && typeof showToastFn === 'function') {
      showToastFn(userMessage, 'error');
    } else {
      console.error('Error:', userMessage);
    }
  };

  /**
   * Handle localStorage errors gracefully
   * @param {Function} operation - Operation to perform on localStorage
   * @returns {*} Result of operation or null on error
   */
  const safeLocalStorage = (operation) => {
    try {
      return operation();
    } catch (error) {
      if (error.name === 'QuotaExceededError' || error.code === 22) {
        logError(error, { type: 'localStorage_quota' });
        console.warn('LocalStorage quota exceeded. Some data may not be saved.');
      } else {
        logError(error, { type: 'localStorage_error' });
      }
      return null;
    }
  };

  /**
   * Create a debounced function that delays execution
   * @param {Function} fn - Function to debounce
   * @param {number} delay - Delay in milliseconds
   * @returns {Function} Debounced function
   */
  const debounce = (fn, delay = 300) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        try {
          fn(...args);
        } catch (error) {
          logError(error, { function: fn.name, type: 'debounced' });
        }
      }, delay);
    };
  };

  /**
   * Create a throttled function that limits execution rate
   * @param {Function} fn - Function to throttle
   * @param {number} limit - Time limit in milliseconds
   * @returns {Function} Throttled function
   */
  const throttle = (fn, limit = 300) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        try {
          fn(...args);
        } catch (error) {
          logError(error, { function: fn.name, type: 'throttled' });
        }
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  /**
   * Validate and parse JSON safely
   * @param {string} jsonString - JSON string to parse
   * @param {*} [defaultValue=null] - Default value if parsing fails
   * @returns {*} Parsed object or default value
   */
  const safeJSONParse = (jsonString, defaultValue = null) => {
    try {
      return JSON.parse(jsonString);
    } catch (error) {
      logError(error, { type: 'json_parse', input: jsonString });
      return defaultValue;
    }
  };

  /**
   * Execute function with fallback
   * @param {Function} fn - Primary function to execute
   * @param {Function} fallback - Fallback function if primary fails
   * @returns {*} Result of primary or fallback function
   */
  const withFallback = (fn, fallback) => {
    try {
      const result = fn();
      return result !== undefined ? result : fallback();
    } catch (error) {
      logError(error, { type: 'fallback' });
      return fallback();
    }
  };

  return {
    logError,
    withErrorHandling,
    safeAsync,
    getUserMessage,
    showErrorToast,
    safeLocalStorage,
    debounce,
    throttle,
    safeJSONParse,
    withFallback
  };
})();

// Export for use in other modules (if using modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ErrorHandler;
}
