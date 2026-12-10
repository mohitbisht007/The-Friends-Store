'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthShell from './AuthShell';
import GoogleButton from './GoogleButton';
import PasswordInput from './PasswordInput';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage, getFieldErrors } from '@/lib/api';

const GOOGLE_ERRORS = {
  google_not_configured: 'Google sign-in is not set up yet. Please use email and password.',
  google_cancelled: 'Google sign-in was cancelled.',
  google_state: 'Your Google sign-in session expired. Please try again.',
  google_unverified: 'Your Google email address is not verified.',
  google_failed: 'We could not sign you in with Google. Please try again.',
};

// only allow in-site paths
const safeNext = (v) => (v && /^\/(?!\/)/.test(v) ? v : '/account');

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading, login } = useAuth();
  const next = safeNext(params.get('next'));

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(GOOGLE_ERRORS[params.get('error')] || '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, next, router]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = 'Please enter a valid email address';
    if (!form.password) nextErrors.password = 'Please enter your password';
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      router.replace(next);
      router.refresh();
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your account."
      footer={
        <>
          New here?{' '}
          <Link href={`/register${next !== '/account' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-medium text-ink underline underline-offset-4 hover:text-rose">
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton next={next} />
      <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-ink-300">
        <span className="h-px flex-1 bg-ink/10" /> or <span className="h-px flex-1 bg-ink/10" />
      </div>

      <form onSubmit={submit} noValidate className="space-y-5">
        {formError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </p>
        )}
        <div>
          <label htmlFor="email" className="field-label">
            Email
          </label>
          <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} className="field" aria-invalid={!!errors.email || undefined} />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="password" className="field-label">
            Password
          </label>
          <PasswordInput id="password" autoComplete="current-password" value={form.password} onChange={set('password')} invalid={!!errors.password} />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3.5">
          {submitting ? <Spinner /> : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
}
