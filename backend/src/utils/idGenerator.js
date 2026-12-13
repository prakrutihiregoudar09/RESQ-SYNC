import crypto from 'crypto';

/**
 * Generates readable unique IDs such as INC-4821 or REQ-9104.
 */
export function generateReadableId(prefix) {
  const randomDigits = crypto.randomInt(1000, 9999);
  const suffix = Date.now().toString().slice(-3);
  return `${prefix}-${randomDigits}${suffix}`;
}
