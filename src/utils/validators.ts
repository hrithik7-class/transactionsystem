// utils/validators.ts
// Input validation utilities

export class Validator {
  static isEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static isPositiveNumber(value: number): boolean {
    return typeof value === 'number' && value > 0;
  }

  static isNonNegativeNumber(value: number): boolean {
    return typeof value === 'number' && value >= 0;
  }

  static isString(value: unknown): value is string {
    return typeof value === 'string' && value.length > 0;
  }

  static isUUID(value: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(value);
  }

  static isValidAmount(amount: unknown): boolean {
    if (typeof amount !== 'number') return false;
    return amount > 0 && Number.isFinite(amount);
  }

  static isValidQuantity(quantity: unknown): boolean {
    if (typeof quantity !== 'number') return false;
    return Number.isInteger(quantity) && quantity > 0;
  }
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateCreditRequest(body: unknown): ValidationResult {
  const errors: string[] = [];
  
  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Request body is required'] };
  }

  const { userId, amount, description } = body as Record<string, unknown>;

  if (!userId || typeof userId !== 'string') {
    errors.push('userId is required and must be a string');
  }

  if (!Validator.isValidAmount(amount)) {
    errors.push('amount is required and must be a positive number');
  }

  if (description !== undefined && typeof description !== 'string') {
    errors.push('description must be a string');
  }

  return { valid: errors.length === 0, errors };
}

export function validateDebitRequest(body: unknown): ValidationResult {
  const errors: string[] = [];
  
  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Request body is required'] };
  }

  const { userId, amount, description } = body as Record<string, unknown>;

  if (!userId || typeof userId !== 'string') {
    errors.push('userId is required and must be a string');
  }

  if (!Validator.isValidAmount(amount)) {
    errors.push('amount is required and must be a positive number');
  }

  if (description !== undefined && typeof description !== 'string') {
    errors.push('description must be a string');
  }

  return { valid: errors.length === 0, errors };
}

export function validateCreateOrderRequest(body: unknown): ValidationResult {
  const errors: string[] = [];
  
  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Request body is required'] };
  }

  const { items, totalAmount } = body as Record<string, unknown>;

  if (!items || !Array.isArray(items) || items.length === 0) {
    errors.push('items is required and must be a non-empty array');
  }

  if (!Validator.isValidAmount(totalAmount)) {
    errors.push('totalAmount is required and must be a positive number');
  }

  if (items && Array.isArray(items)) {
    items.forEach((item, index) => {
      const orderItem = item as Record<string, unknown>;
      if (!orderItem.productId || typeof orderItem.productId !== 'string') {
        errors.push(`items[${index}].productId is required`);
      }
      if (!Validator.isValidQuantity(orderItem.quantity)) {
        errors.push(`items[${index}].quantity must be a positive integer`);
      }
      if (!Validator.isValidAmount(orderItem.price)) {
        errors.push(`items[${index}].price must be a positive number`);
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

export default {
  Validator,
  validateCreditRequest,
  validateDebitRequest,
  validateCreateOrderRequest,
};
