'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { whatsappLink } from '@/lib/utils';
import { SITE } from '@/lib/config';

// The MVP has no email service, so the enquiry opens WhatsApp with the message pre-filled.
export default function ContactForm() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', phone: '', occasion: '', message: '' });
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name';
    if (form.message.trim().length < 10) next.message = 'Please tell us a little more (at least 10 characters)';
    setErrors(next);
    if (Object.keys(next).length) return;

    const text = `Hello ${SITE.name}! My name is ${form.name.trim()}.${form.occasion ? `\nOccasion: ${form.occasion}` : ''}${form.phone ? `\nPhone: ${form.phone}` : ''}\n\n${form.message.trim()}`;
    window.open(whatsappLink(text), '_blank', 'noopener,noreferrer');
    toast.success('Opening WhatsApp with your message…');
  };

  return (
    <form onSubmit={submit} noValidate className="card space-y-5 p-6 sm:p-9">
      <h2 className="text-3xl">Send us a message</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="field-label">
            Your name
          </label>
          <input id="c-name" value={form.name} onChange={set('name')} className="field" autoComplete="name" />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="c-phone" className="field-label">
            Phone (optional)
          </label>
          <input id="c-phone" value={form.phone} onChange={set('phone')} className="field" autoComplete="tel" inputMode="tel" />
        </div>
      </div>
      <div>
        <label htmlFor="c-occasion" className="field-label">
          Occasion (optional)
        </label>
        <input id="c-occasion" value={form.occasion} onChange={set('occasion')} placeholder="Birthday, anniversary, corporate…" className="field" />
      </div>
      <div>
        <label htmlFor="c-message" className="field-label">
          How can we help?
        </label>
        <textarea id="c-message" rows={5} value={form.message} onChange={set('message')} placeholder="Tell us about the person, your budget and any ideas…" className="field" />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>
      <button type="submit" className="btn-primary w-full sm:w-auto">
        <Send className="h-4 w-4" /> Send via WhatsApp
      </button>
    </form>
  );
}
