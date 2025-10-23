const { body, param, query, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User validation rules
const validateUserRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('phone')
    .isMobilePhone('id-ID')
    .withMessage('Valid Indonesian phone number is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('full_name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('date_of_birth')
    .optional()
    .isISO8601()
    .withMessage('Valid date of birth is required'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),
  handleValidationErrors
];

const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

const validatePhoneVerification = [
  body('phone')
    .isMobilePhone('id-ID')
    .withMessage('Valid Indonesian phone number is required'),
  body('verification_code')
    .isLength({ min: 4, max: 6 })
    .isNumeric()
    .withMessage('Valid verification code is required'),
  handleValidationErrors
];

// Driver validation rules
const validateDriverRegistration = [
  body('license_number')
    .trim()
    .isLength({ min: 5, max: 20 })
    .withMessage('License number must be between 5 and 20 characters'),
  body('vehicle_type')
    .isIn(['motorcycle', 'car'])
    .withMessage('Vehicle type must be motorcycle or car'),
  body('vehicle_brand')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Vehicle brand must be between 2 and 50 characters'),
  body('vehicle_model')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Vehicle model must be between 2 and 50 characters'),
  body('vehicle_year')
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage('Valid vehicle year is required'),
  body('vehicle_color')
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage('Vehicle color must be between 2 and 30 characters'),
  body('vehicle_plate')
    .trim()
    .isLength({ min: 5, max: 15 })
    .withMessage('Vehicle plate must be between 5 and 15 characters'),
  body('bank_account')
    .trim()
    .isLength({ min: 10, max: 20 })
    .withMessage('Valid bank account number is required'),
  body('bank_name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Bank name must be between 2 and 50 characters'),
  handleValidationErrors
];

// Order validation rules
const validateOrderCreation = [
  body('pickup_location')
    .isObject()
    .withMessage('Pickup location is required'),
  body('pickup_location.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid pickup latitude is required'),
  body('pickup_location.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid pickup longitude is required'),
  body('pickup_address')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Pickup address must be between 10 and 500 characters'),
  body('destination_location')
    .isObject()
    .withMessage('Destination location is required'),
  body('destination_location.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid destination latitude is required'),
  body('destination_location.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid destination longitude is required'),
  body('destination_address')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Destination address must be between 10 and 500 characters'),
  body('payment_method')
    .isIn(['cash', 'gopay', 'ovo', 'dana', 'credit_card'])
    .withMessage('Valid payment method is required'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must not exceed 500 characters'),
  handleValidationErrors
];

const validateOrderId = [
  param('id')
    .isUUID()
    .withMessage('Valid order ID is required'),
  handleValidationErrors
];

// Payment validation rules
const validatePayment = [
  body('order_id')
    .isUUID()
    .withMessage('Valid order ID is required'),
  body('amount')
    .isFloat({ min: 0 })
    .withMessage('Valid payment amount is required'),
  body('payment_method')
    .isIn(['cash', 'gopay', 'ovo', 'dana', 'credit_card'])
    .withMessage('Valid payment method is required'),
  handleValidationErrors
];

// Location validation rules
const validateLocationUpdate = [
  body('location')
    .isObject()
    .withMessage('Location is required'),
  body('location.lat')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid latitude is required'),
  body('location.lng')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid longitude is required'),
  handleValidationErrors
];

// Chat validation rules
const validateChatMessage = [
  body('order_id')
    .isUUID()
    .withMessage('Valid order ID is required'),
  body('message')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be between 1 and 1000 characters'),
  handleValidationErrors
];

// Review validation rules
const validateReview = [
  body('order_id')
    .isUUID()
    .withMessage('Valid order ID is required'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment must not exceed 500 characters'),
  handleValidationErrors
];

// Admin validation rules
const validatePricingZone = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Zone name must be between 2 and 100 characters'),
  body('base_fare')
    .isFloat({ min: 0 })
    .withMessage('Valid base fare is required'),
  body('per_km_rate')
    .isFloat({ min: 0 })
    .withMessage('Valid per km rate is required'),
  body('per_minute_rate')
    .isFloat({ min: 0 })
    .withMessage('Valid per minute rate is required'),
  body('minimum_fare')
    .isFloat({ min: 0 })
    .withMessage('Valid minimum fare is required'),
  handleValidationErrors
];

// Query validation rules
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validatePhoneVerification,
  validateDriverRegistration,
  validateOrderCreation,
  validateOrderId,
  validatePayment,
  validateLocationUpdate,
  validateChatMessage,
  validateReview,
  validatePricingZone,
  validatePagination
};
