// utils/normalize.js

export const normalizeEmail = (email) => {
  if (!email) return null;
  return email.trim().toLowerCase();
};

export const normalizePhone = (phone) => {
  if (!phone) return null;
  return phone.replace(/\D/g, ""); // remove non-digits
};