/**
 * Beginner-friendly form validation and Reachability Analysis helpers.
 */

export function validateEmail(email) {
  if (!email || !email.trim()) {
    return 'Email address is required.';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.trim())) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validatePhone(phone) {
  if (!phone || !phone.trim()) {
    return 'Phone number is required.';
  }
  // Allow digits, spaces, +, -, and parentheses; require at least 10 digits.
  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return 'Please enter a valid phone number (10 to 15 digits).';
  }
  return '';
}

export function validateRequired(value, label) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${label} is required.`;
  }
  return '';
}

export function validatePassword(password) {
  if (!password) {
    return 'Password is required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  return '';
}

export function validatePasswordConfirmation(password, confirmPassword) {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return '';
}

/**
 * Calculates the 8-factor weighted Reachability Score.
 * Each factor score is clamped between 0 and 100.
 * Formula: Sum of (Factor Score * Factor Weight) / 100
 */
export function calculateReachabilityScore(factors) {
  const weightedSum = factors.reduce((total, factor) => {
    const clampedScore = Math.max(0, Math.min(100, Number(factor.score) || 0));
    return total + clampedScore * factor.weight;
  }, 0);

  const overallScore = Number((weightedSum / 100).toFixed(1));

  let confidence = 'Low';
  if (overallScore >= 80) {
    confidence = 'High';
  } else if (overallScore >= 50) {
    confidence = 'Moderate';
  }

  return { overallScore, confidence };
}
