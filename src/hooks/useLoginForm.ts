/**
 * All login form logic: field state, client-side validation, submit, and
 * turning thrown API errors into a message the screen can display.
 *
 * Keeps app/(auth)/login.tsx thin — the route only renders what this returns.
 */
import { useCallback, useState } from 'react';
import { useAuth } from '@/auth';
import { ApiError, NetworkError } from '@/api/client';
import { isValidEmail, isValidPassword } from '@/utils/validation';

type FieldErrors = {
  email?: string;
  password?: string;
  /** Error that belongs to the whole form, not one field. */
  form?: string;
};

/** Maps a thrown error to something worth showing a user. */
function toMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'Incorrect email or password.';
    if (error.status === 429) return 'Too many attempts. Try again shortly.';
    if (error.status >= 500) return 'The server is having trouble. Try again later.';
    return error.message;
  }
  if (error instanceof NetworkError) {
    return 'Could not reach the server. Check your connection.';
  }
  return 'Something went wrong. Try again.';
}

export function useLoginForm() {
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = useCallback((): FieldErrors => {
    const next: FieldErrors = {};
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (!isValidPassword(password)) next.password = 'Password must be at least 8 characters.';
    return next;
  }, [email, password]);

  const submit = useCallback(async () => {
    if (isSubmitting) return;

    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      // On success AuthProvider flips status to 'signedIn' and the (auth)
      // layout redirects into the app — no navigation call needed here.
      await signIn({ email: email.trim(), password });
    } catch (error) {
      setErrors({ form: toMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  }, [email, password, isSubmitting, validate, signIn]);

  return {
    email,
    password,
    errors,
    isSubmitting,
    /** Clears a field's error as soon as the user edits it. */
    onChangeEmail: (value: string) => {
      setEmail(value);
      if (errors.email || errors.form) setErrors((e) => ({ ...e, email: undefined, form: undefined }));
    },
    onChangePassword: (value: string) => {
      setPassword(value);
      if (errors.password || errors.form) {
        setErrors((e) => ({ ...e, password: undefined, form: undefined }));
      }
    },
    submit,
  };
}
