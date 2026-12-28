export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const CONTACT_LIMITS = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_EMAIL_LENGTH: 254,
  MIN_MESSAGE_LENGTH: 10,
  MAX_MESSAGE_LENGTH: 2000,
} as const;

export type ContactFormInput = {
  name: string;
  email: string;
  message: string;
};

export type ContactFieldErrors = {
  name?: string;
  email?: string;
  message?: string;
};

export function validateContactFields(input: ContactFormInput): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (name.length < CONTACT_LIMITS.MIN_NAME_LENGTH) {
    errors.name = `Please enter your name (at least ${CONTACT_LIMITS.MIN_NAME_LENGTH} characters).`;
  } else if (name.length > CONTACT_LIMITS.MAX_NAME_LENGTH) {
    errors.name = `Name must be ${CONTACT_LIMITS.MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (email.length > CONTACT_LIMITS.MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (message.length < CONTACT_LIMITS.MIN_MESSAGE_LENGTH) {
    errors.message = `Please write a short message (at least ${CONTACT_LIMITS.MIN_MESSAGE_LENGTH} characters).`;
  } else if (message.length > CONTACT_LIMITS.MAX_MESSAGE_LENGTH) {
    errors.message = `Message must be ${CONTACT_LIMITS.MAX_MESSAGE_LENGTH.toLocaleString()} characters or fewer.`;
  }

  return errors;
}