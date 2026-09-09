const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validePhone = /^\+?1?[\s.-]?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/;

export function validateEmail(value) {
  if (!value?.trim()) return 'Email is required';
  if (!validEmail.test(value.trim())) return 'Enter a valid email address.';
  return '';
}

export function validatePhone(value) {
  if (!value?.trim()) return 'Phone number is required';
  if (!validePhone.test(value.trim())) return 'Enter a valid phone number (e.g. (123) 456-7890).';
  return '';
}

export function validatePassword(value, minLength = 10) {
  if (!value) return 'Password is required';
  if (value.length < minLength) return `Password needs to be at least ${minLength} characters long.`;
  return '';
}
