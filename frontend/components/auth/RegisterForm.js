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

const safeNext = (v) => (v && /^\/(?!\/)/.test(v) ? v : '/account');

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your full name';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Please enter a valid email address';
  if (f.password.length < 8) e.password = 'Password must be at least 8 characters';
  else if (!/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) e.password = 'Use at least one letter and one number';
  if (f.confirmPassword !== f.password) e.confirmPassword = 'Passwords do not match';
  return e;
}

export default function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading, register } = useAuth();
  const next = safeNext(params.get('next'));

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, next, router]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await register({ ...form, name: form.name.trim(), email: form.email.trim() });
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
      title="Create your account"
      subtitle="Join The Friends Store in a few seconds."
      footer={
        <>
          Already have an account?{' '}
          <Link href={`/login${next !== '/account' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-medium text-ink underline underline-offset-4 hover:text-rose">
            Sign in
          </Link>
        </>
      }
    >
      <GoogleButton next={next} label="Sign up with Google" />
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
          <label htmlFor="name" className="field-label">
            Full name
          </label>
          <input id="name" autoComplete="name" value={form.name} onChange={set('name')} className="field" aria-invalid={!!errors.name || undefined} />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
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
          <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={set('password')} placeholder="At least 8 characters, with a number" invalid={!!errors.password} />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <div>
          <label htmlFor="confirmPassword" className="field-label">
            Confirm password
          </label>
          <PasswordInput id="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} invalid={!!errors.confirmPassword} />
          {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3.5">
          {submitting ? <Spinner /> : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
