'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, X, ArrowLeft } from 'lucide-react';
import api, { getErrorMessage, getFieldErrors } from '@/lib/api';
import ImageUploader from './ImageUploader';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import { slugify } from '@/lib/utils';

const EMPTY = {
  name: '',
  slug: '',
  shortDescription: '',
  description: '',
  price: '',
  originalPrice: '',
  category: '',
  images: [],
  hamperContents: [],
  customizationInfo: '',
  isFeatured: false,
  isAvailable: true,
};

function fromProduct(p) {
  return {
    name: p.name,
    slug: p.slug,
    shortDescription: p.shortDescription || '',
    description: p.description || '',
    price: String(p.price),
    originalPrice: p.originalPrice ? String(p.originalPrice) : '',
    category: p.category?._id || p.category || '',
    images: p.images || [],
    hamperContents: p.hamperContents || [],
    customizationInfo: p.customizationInfo || '',
    isFeatured: !!p.isFeatured,
    isAvailable: p.isAvailable !== false,
  };
}

function Field({ label, htmlFor, error, hint, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="field-label">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-400">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function Toggle({ checked, onChange, label, text }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <span className="relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="absolute inset-0 rounded-full bg-ink/15 transition peer-checked:bg-ink peer-focus-visible:ring-4 peer-focus-visible:ring-blush-200" />
        <span className="absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-ink-400">{text}</span>
      </span>
    </label>
  );
}

export default function ProductForm({ product }) {
  const router = useRouter();
  const toast = useToast();
  const isEdit = !!product;

  const [form, setForm] = useState(product ? fromProduct(product) : EMPTY);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [item, setItem] = useState('');

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories))
      .catch(() => toast.error('Could not load categories.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setVal = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onName = (e) => {
    const name = e.target.value;
    setForm((f) => ({ ...f, name, ...(slugTouched ? {} : { slug: slugify(name) }) }));
  };

  const addItem = () => {
    const v = item.trim();
    if (!v) return;
    if (!form.hamperContents.includes(v)) setVal('hamperContents', [...form.hamperContents, v]);
    setItem('');
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Please enter a product name';
    if (form.price === '' || Number(form.price) < 0 || Number.isNaN(Number(form.price))) e.price = 'Enter the selling price';
    if (form.originalPrice !== '' && Number(form.originalPrice) < Number(form.price)) e.originalPrice = 'Original price must be at least the selling price';
    if (!form.category) e.category = 'Please choose a category';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return toast.error('Please fix the highlighted fields.');

    const payload = {
      ...form,
      name: form.name.trim(),
      slug: form.slug.trim(),
      price: Number(form.price),
      originalPrice: form.originalPrice === '' ? null : Number(form.originalPrice),
    };

    setSaving(true);
    try {
      if (isEdit) await api.put(`/products/${product._id}`, payload);
      else await api.post('/products', payload);
      toast.success(isEdit ? 'Product updated' : 'Product created');
      router.push('/admin/products');
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <Link href="/admin/products" className="mb-6 inline-flex items-center gap-2 text-sm text-ink-500 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All products
      </Link>
      <h1 className="mb-8 text-4xl sm:text-5xl">{isEdit ? 'Edit product' : 'Add product'}</h1>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="card space-y-5 p-6 sm:p-8">
            <h2 className="text-2xl">Basics</h2>
            <Field label="Name" htmlFor="p-name" error={errors.name}>
              <input id="p-name" value={form.name} onChange={onName} className="field" placeholder="Birthday Special Hamper" />
            </Field>
            <Field label="Slug (URL)" htmlFor="p-slug" error={errors.slug} hint={`Shown as /shop/${form.slug || 'your-slug'}. Leave empty to generate from the name.`}>
              <input
                id="p-slug"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setVal('slug', slugify(e.target.value));
                }}
                className="field"
                placeholder="birthday-special-hamper"
              />
            </Field>
            <Field label="Short description" htmlFor="p-short" error={errors.shortDescription} hint={`${form.shortDescription.length}/200 · shown on product cards and in search results`}>
              <input id="p-short" maxLength={200} value={form.shortDescription} onChange={set('shortDescription')} className="field" />
            </Field>
            <Field label="Full description" htmlFor="p-desc" error={errors.description} hint="Leave a blank line between paragraphs.">
              <textarea id="p-desc" rows={6} value={form.description} onChange={set('description')} className="field" />
            </Field>
          </section>

          <section className="card space-y-5 p-6 sm:p-8">
            <h2 className="text-2xl">What&apos;s inside</h2>
            <div className="flex gap-2">
              <input
                value={item}
                onChange={(e) => setItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addItem();
                  }
                }}
                placeholder="e.g. Scented candle"
                aria-label="Hamper item"
                className="field"
              />
              <button type="button" onClick={addItem} className="btn-outline shrink-0">
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            {form.hamperContents.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {form.hamperContents.map((c) => (
                  <li key={c} className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 py-1.5 pl-4 pr-2 text-sm">
                    {c}
                    <button type="button" onClick={() => setVal('hamperContents', form.hamperContents.filter((x) => x !== c))} aria-label={`Remove ${c}`} className="rounded-full p-1 hover:bg-blush-200">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-400">No items added yet. Press Enter after each item.</p>
            )}
            <Field label="Customisation information" htmlFor="p-custom" hint="Shown in the “Make it yours” box on the product page.">
              <textarea id="p-custom" rows={3} value={form.customizationInfo} onChange={set('customizationInfo')} className="field" />
            </Field>
          </section>

          <section className="card p-6 sm:p-8">
            <h2 className="mb-5 text-2xl">Images</h2>
            <ImageUploader value={form.images} onChange={(v) => setVal('images', v)} folder="products" max={8} />
          </section>
        </div>

        <div className="space-y-6">
          <section className="card space-y-5 p-6 sm:p-8">
            <h2 className="text-2xl">Pricing &amp; category</h2>
            <Field label="Selling price (₹)" htmlFor="p-price" error={errors.price}>
              <input id="p-price" type="number" min="0" step="1" inputMode="decimal" value={form.price} onChange={set('price')} className="field" />
            </Field>
            <Field label="Original price (₹)" htmlFor="p-orig" error={errors.originalPrice} hint="Optional. Shows a strike-through price and discount badge.">
              <input id="p-orig" type="number" min="0" step="1" inputMode="decimal" value={form.originalPrice} onChange={set('originalPrice')} className="field" />
            </Field>
            <Field label="Category" htmlFor="p-cat" error={errors.category}>
              <select id="p-cat" value={form.category} onChange={set('category')} className="field">
                <option value="">Select a category…</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          </section>

          <section className="card space-y-5 p-6 sm:p-8">
            <h2 className="text-2xl">Visibility</h2>
            <Toggle checked={form.isFeatured} onChange={(v) => setVal('isFeatured', v)} label="Featured" text="Show on the homepage." />
            <Toggle checked={form.isAvailable} onChange={(v) => setVal('isAvailable', v)} label="Available" text="Turn off to mark as out of stock." />
          </section>

          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary flex-1 !py-3.5">
              {saving ? <Spinner /> : isEdit ? 'Save changes' : 'Create product'}
            </button>
            <Link href="/admin/products" className="btn-outline !py-3.5">
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
