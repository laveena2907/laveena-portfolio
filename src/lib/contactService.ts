import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured, trackEvent } from '../firebase.js';

export interface ContactSubmissionInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}

export interface ValidationErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COOLDOWN_MS = 45_000;
const COOLDOWN_STORAGE_KEY = 'lg-contact-last-sent';

export function validateContactForm(input: ContactSubmissionInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2 || name.length > 80) {
    errors.name = 'Please enter your name (2–80 characters).';
  }
  if (!EMAIL_REGEX.test(email) || email.length > 120) {
    errors.email = 'Please enter a valid email address.';
  }
  if (subject.length < 2 || subject.length > 120) {
    errors.subject = 'Please add a short subject (2–120 characters).';
  }
  if (message.length < 10 || message.length > 2000) {
    errors.message = 'Please write a message of at least 10 characters.';
  }

  return errors;
}

function getRemainingCooldownSeconds(): number {
  try {
    const raw = sessionStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    if (Number.isNaN(elapsed) || elapsed >= COOLDOWN_MS) return 0;
    return Math.ceil((COOLDOWN_MS - elapsed) / 1000);
  } catch {
    return 0;
  }
}

function markSubmissionTimestamp(): void {
  try {
    sessionStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
}

export async function submitContactMessage(
  input: ContactSubmissionInput
): Promise<{ status: 'success' | 'spam_ignored' }> {
  // Silent bot trap: if hidden honeypot field is filled, ignore without writing
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { status: 'spam_ignored' };
  }

  const remaining = getRemainingCooldownSeconds();
  if (remaining > 0) {
    throw new Error(`Please wait ${remaining}s before sending another message.`);
  }

  const errors = validateContactForm(input);
  if (Object.keys(errors).length > 0) {
    const firstError = Object.values(errors)[0] || 'Please check all required fields.';
    throw new Error(firstError);
  }

  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase is not configured yet. Please add your VITE_FIREBASE_* variables to .env (or Vercel) or email glaveena29@gmail.com directly.'
    );
  }

  await addDoc(collection(db, 'contactMessages'), {
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    createdAt: serverTimestamp(),
  });

  markSubmissionTimestamp();
  void trackEvent('contact_form_submitted', {
    subject_length: input.subject.trim().length,
  });

  return { status: 'success' };
}
