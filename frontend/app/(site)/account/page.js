'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Camera, LogOut, LayoutDashboard, Pencil, Check, X, KeyRound } from 'lucide-react';
import api, { getErrorMessage, getFieldErrors } from '@/lib/api';
import useRequireAuth from '@/hooks/useRequireAuth';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PageLoader, Spinner } from '@/components/ui/Spinner';
import PasswordInput from '@/components/auth/PasswordInput';
import { formatDate, initials } from '@/lib/utils';

export default function AccountPage() {
  const router = useRouter();
  const { user, loading } = useRequireAuth();
  const { setUser, logout } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState('');
  const [uploading, setUploading] = useState(false);

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [pwSaving, setPwSaving] = useState(false);

  if (loading) return <PageLoader />;

  const startEdit = () => {
    setName(user.name);
    setNameError('');
    setEditing(true);
  };

  const saveName = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setNameError('Please enter your full name');
    setSaving(true);
    try {
      const { data } = await api.put('/auth/me', { name: name.trim() });
      setUser(data.user);
      setEditing(false);
      toast.success('Profile updated');
    } catch (err) {
      setNameError(getFieldErrors(err).name || getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('That image is too large (maximum 5 MB).');
    const form = new FormData();
    form.append('avatar', file);
    setUploading(true);
    try {
      const { data } = await api.put('/auth/me', form);
      setUser(data.user);
      toast.success('Profile photo updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const found = {};
    if (user.hasPassword && !pw.currentPassword) found.currentPassword = 'Please enter your current password';
    if (pw.newPassword.length < 8 || !/[A-Za-z]/.test(pw.newPassword) || !/\d/.test(pw.newPassword)) {
      found.newPassword = 'At least 8 characters, with a letter and a number';
    }
    setPwErrors(found);
    if (Object.keys(found).length) return;
    setPwSaving(true);
    try {
      const { data } = await api.put('/auth/password', pw);
      setUser(data.user);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success(user.hasPassword ? 'Password changed' : 'Password set – you can now sign in with email too');
    } catch (err) {
      setPwErrors({ ...getFieldErrors(err), ...(getFieldErrors(err).newPassword ? {} : { currentPassword: getErrorMessage(err) }) });
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
    router.refresh();
  };

  return (
    <div className="container-x max-w-3xl py-12 sm:py-16">
      <p className="eyebrow">My account</p>
      <h1 className="mt-3 text-5xl">Hello, {user.name.split(' ')[0]}</h1>

      <section className="card mt-10 p-6 sm:p-9">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative mx-auto sm:mx-0">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-blush-200 text-3xl font-medium">
              {user.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.profileImage} alt={`${user.name} profile`} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              ) : (
                initials(user.name)
              )}
            </div>
            <button onClick={() => fileRef.current?.click()} disabled={uploading} aria-label="Change profile photo" className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-cream-50 shadow-lift transition hover:bg-ink-700">
              {uploading ? <Spinner /> : <Camera className="h-4 w-4" />}
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} className="hidden" />
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            {editing ? (
              <form onSubmit={saveName} className="space-y-2">
                <label htmlFor="acct-name" className="field-label">
                  Full name
                </label>
                <div className="flex gap-2">
                  <input id="acct-name" value={name} onChange={(e) => setName(e.target.value)} autoFocus className="field" />
                  <button type="submit" disabled={saving} className="btn-primary !px-4" aria-label="Save name">
                    {saving ? <Spinner /> : <Check className="h-4 w-4" />}
                  </button>
                  <button type="button" onClick={() => setEditing(false)} className="btn-outline !px-4" aria-label="Cancel">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {nameError && <p className="field-error">{nameError}</p>}
              </form>
            ) : (
              <>
                <h2 className="truncate text-4xl">{user.name}</h2>
                <p className="mt-1 truncate text-ink-500">{user.email}</p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  {user.role === 'admin' && <span className="badge bg-ink text-cream-50">Admin</span>}
                  {user.hasGoogle && <span className="badge bg-blush-100 text-rose">Google connected</span>}
                  <span className="text-xs text-ink-400">Member since {formatDate(user.createdAt, { month: 'long', year: 'numeric' })}</span>
                </div>
              </>
            )}
          </div>

          {!editing && (
            <button onClick={startEdit} className="btn-outline btn-sm self-center">
              <Pencil className="h-3.5 w-3.5" /> Edit profile
            </button>
          )}
        </div>
      </section>

      <section className="card mt-6 p-6 sm:p-9">
        <h2 className="flex items-center gap-2 text-3xl">
          <KeyRound className="h-6 w-6 text-rose" strokeWidth={1.4} /> {user.hasPassword ? 'Change password' : 'Set a password'}
        </h2>
        {!user.hasPassword && <p className="mt-1 text-sm text-ink-500">You signed up with Google. Add a password if you also want to sign in with your email.</p>}
        <form onSubmit={savePassword} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
          {user.hasPassword && (
            <div>
              <label htmlFor="cur-pw" className="field-label">
                Current password
              </label>
              <PasswordInput id="cur-pw" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))} invalid={!!pwErrors.currentPassword} />
              {pwErrors.currentPassword && <p className="field-error">{pwErrors.currentPassword}</p>}
            </div>
          )}
          <div className={user.hasPassword ? '' : 'sm:col-span-2'}>
            <label htmlFor="new-pw" className="field-label">
              New password
            </label>
            <PasswordInput id="new-pw" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))} invalid={!!pwErrors.newPassword} />
            {pwErrors.newPassword && <p className="field-error">{pwErrors.newPassword}</p>}
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={pwSaving} className="btn-primary">
              {pwSaving ? <Spinner /> : user.hasPassword ? 'Update password' : 'Set password'}
            </button>
          </div>
        </form>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        {user.role === 'admin' && (
          <Link href="/admin" className="btn-outline">
            <LayoutDashboard className="h-4 w-4" /> Admin dashboard
          </Link>
        )}
        <button onClick={handleLogout} className="btn-ghost">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );
}
