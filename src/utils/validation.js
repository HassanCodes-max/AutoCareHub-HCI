// Form validation rules. Every function returns an object of
// { fieldName: "message" }. An empty object means the form is valid.
// Messages say what is wrong AND how to fix it (Nielsen heuristic 9).

import { daysUntil } from './format';

const CURRENT_YEAR = new Date().getFullYear();

export function isEmail(value = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** Password rules shown live as a checklist while the user types. */
export function passwordRules(password = '') {
  return [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter (A–Z)', met: /[A-Z]/.test(password) },
    { label: 'One number (0–9)', met: /\d/.test(password) },
    { label: 'One symbol (e.g. @ # !)', met: /[^A-Za-z0-9]/.test(password) },
  ];
}

export function passwordStrength(password = '') {
  const met = passwordRules(password).filter((rule) => rule.met).length;
  if (!password) return { score: 0, label: '' };
  if (met <= 2) return { score: 1, label: 'Weak' };
  if (met === 3) return { score: 2, label: 'Fair' };
  return { score: 3, label: 'Strong' };
}

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';

// ---- Authentication ---------------------------------------------------------

export function validateLogin({ email, password }) {
  const errors = {};
  if (isBlank(email)) errors.email = 'Enter your email address.';
  else if (!isEmail(email)) errors.email = 'Enter a valid email address, for example name@example.com.';
  if (isBlank(password)) errors.password = 'Enter your password.';
  return errors;
}

export function validateSignup({ name, email, password, confirmPassword, terms }) {
  const errors = {};
  if (isBlank(name)) errors.name = 'Enter your full name.';
  else if (name.trim().length < 3) errors.name = 'Name must be at least 3 characters.';
  if (isBlank(email)) errors.email = 'Enter your email address.';
  else if (!isEmail(email)) errors.email = 'Enter a valid email address, for example name@example.com.';
  if (isBlank(password)) errors.password = 'Create a password.';
  else if (passwordRules(password).some((rule) => !rule.met)) {
    errors.password = 'Password does not meet all the requirements listed below.';
  }
  if (isBlank(confirmPassword)) errors.confirmPassword = 'Re-enter your password.';
  else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
  if (!terms) errors.terms = 'You must accept the terms to create an account.';
  return errors;
}

export function validatePasswordChange({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};
  if (isBlank(currentPassword)) errors.currentPassword = 'Enter your current password.';
  if (isBlank(newPassword)) errors.newPassword = 'Enter a new password.';
  else if (passwordRules(newPassword).some((rule) => !rule.met)) {
    errors.newPassword = 'New password does not meet all the requirements.';
  } else if (newPassword === currentPassword) {
    errors.newPassword = 'New password must be different from the current one.';
  }
  if (confirmPassword !== newPassword) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}

export function validateProfile({ name, phone }) {
  const errors = {};
  if (isBlank(name)) errors.name = 'Enter your full name.';
  if (!isBlank(phone) && !/^[+\d][\d\s-]{6,16}$/.test(phone.trim())) {
    errors.phone = 'Use digits only, for example +92 300 1234567.';
  }
  return errors;
}

// ---- Vehicles ---------------------------------------------------------------

export function validateVehicle(values) {
  const errors = {};
  if (isBlank(values.make)) errors.make = 'Choose the vehicle make.';
  if (isBlank(values.model)) errors.model = 'Enter the model, for example Corolla.';
  const year = Number(values.year);
  if (isBlank(values.year)) errors.year = 'Enter the manufacturing year.';
  else if (!Number.isInteger(year) || year < 1980 || year > CURRENT_YEAR + 1) {
    errors.year = `Year must be between 1980 and ${CURRENT_YEAR + 1}.`;
  }
  if (isBlank(values.registration)) errors.registration = 'Enter the registration number.';
  else if (!/^[A-Z]{2,4}[- ]?\d{1,4}$/i.test(values.registration.trim())) {
    errors.registration = 'Use letters then numbers, for example LEA-1234.';
  }
  if (isBlank(values.fuelType)) errors.fuelType = 'Choose a fuel type.';
  if (isBlank(values.mileage)) errors.mileage = 'Enter the current odometer reading.';
  else if (Number(values.mileage) < 0 || Number.isNaN(Number(values.mileage))) {
    errors.mileage = 'Mileage cannot be negative.';
  }
  return errors;
}

// ---- Service records --------------------------------------------------------

export function validateService(values) {
  const errors = {};
  if (isBlank(values.vehicleId)) errors.vehicleId = 'Choose which vehicle was serviced.';
  if (isBlank(values.type)) errors.type = 'Choose the type of service.';
  if (isBlank(values.date)) errors.date = 'Enter the service date.';
  else if (daysUntil(values.date) > 0) errors.date = 'Service date cannot be in the future.';
  if (isBlank(values.provider)) errors.provider = 'Enter the workshop or service provider name.';
  if (isBlank(values.cost)) errors.cost = 'Enter the cost (enter 0 if it was free).';
  else if (Number(values.cost) < 0) errors.cost = 'Cost cannot be negative.';
  if (!isBlank(values.mileage) && Number(values.mileage) < 0) errors.mileage = 'Mileage cannot be negative.';
  return errors;
}

// ---- Expenses ---------------------------------------------------------------

export function validateExpense(values) {
  const errors = {};
  if (isBlank(values.vehicleId)) errors.vehicleId = 'Choose a vehicle.';
  if (isBlank(values.category)) errors.category = 'Choose a category.';
  if (isBlank(values.amount)) errors.amount = 'Enter the amount spent.';
  else if (!(Number(values.amount) > 0)) errors.amount = 'Amount must be greater than 0.';
  if (isBlank(values.date)) errors.date = 'Enter the date of the expense.';
  else if (daysUntil(values.date) > 0) errors.date = 'Expense date cannot be in the future.';
  return errors;
}

// ---- Reminders --------------------------------------------------------------

export function validateReminder(values) {
  const errors = {};
  if (isBlank(values.vehicleId)) errors.vehicleId = 'Choose a vehicle.';
  if (isBlank(values.type)) errors.type = 'Choose what needs to be done.';
  if (isBlank(values.title)) errors.title = 'Give the reminder a short title.';
  if (isBlank(values.dueDate)) errors.dueDate = 'Choose a due date.';
  if (!isBlank(values.dueMileage) && Number(values.dueMileage) < 0) {
    errors.dueMileage = 'Mileage cannot be negative.';
  }
  return errors;
}

// ---- Service providers (admin) ---------------------------------------------

export function validateProvider(values) {
  const errors = {};
  if (isBlank(values.name)) errors.name = 'Enter the provider name.';
  if (isBlank(values.category)) errors.category = 'Choose a main category.';
  if (isBlank(values.address)) errors.address = 'Enter the address.';
  if (isBlank(values.phone)) errors.phone = 'Enter a contact number.';
  if (isBlank(values.openTime) || isBlank(values.closeTime)) errors.openTime = 'Enter opening and closing times.';
  else if (values.openTime >= values.closeTime) errors.openTime = 'Closing time must be after opening time.';
  if (!values.days || values.days.length === 0) errors.days = 'Select at least one working day.';
  const rating = Number(values.rating);
  if (isBlank(values.rating) || rating < 1 || rating > 5) errors.rating = 'Rating must be between 1 and 5.';
  return errors;
}
