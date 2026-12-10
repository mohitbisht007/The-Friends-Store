'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api, { getErrorMessage, getFieldErrors } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { PageHeader, Modal, ConfirmDialog, TableSkeleton } from '@/components/admin/ui';
import ImageUploader from '@/components/admin/ImageUploader';
import ProductImage from '@/components/ui/ProductImage';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Spinner } from '@/components/ui/Spinner';
import { slugify } from '@/lib/utils';

const EMPTY = { name: '', slug: '', description: '', image: '' };

export default function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [editing, setEditing] = useState(null); // null | 'new' | category
  const [form, setForm] = useState(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories);
    } catch (_) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setForm(EMPTY);
    setSlugTouched(false);
    setErrors({});
    setEditing('new');
  };
  const openEdit = (c) => {
    setForm({ name: c.name, slug: c.slug, description: c.description || '', image: c.image || '' });
    setSlugTouched(true);
    setErrors({});
    setEditing(c);
  };

  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setErrors({ name: 'Please enter a category name' });
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim(), slug: form.slug.trim() };
      if (editing === 'new') await api.post('/categories', payload);
      else await api.put(`/categories/${editing._id}`, payload);
      toast.success(editing === 'new' ? 'Category created' : 'Category updated');
      setEditing(null);
      load();
    } catch (err) {
      setErrors({ ...getFieldErrors(err), ...(err?.response?.status === 409 ? { name: getErrorMessage(err) } : {}) });
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/categories/${toDelete._id}`);
      toast.success(`“${toDelete.name}” deleted`);
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Categories"
        text="These appear on the homepage and as shop filters."
        action={
          <button onClick={openNew} className="btn-primary">
            <Plus className="h-4 w-4" /> Add category
          </button>
        }
      />

      {error ? (
        <ErrorState onRetry={load} />
      ) : loading ? (
        <TableSkeleton />
      ) : categories.length === 0 ? (
        <div className="card">
          <EmptyState title="No categories yet" text="Create a category before adding products." action={<button onClick={openNew} className="btn-primary">Add category</button>} />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((c) => (
            <article key={c._id} className="card overflow-hidden">
              <div className="relative aspect-[16/9] bg-cream-200">
                <ProductImage src={c.image} alt={c.name} sizes="(min-width:1280px) 28vw, (min-width:640px) 45vw, 100vw" className="object-cover" />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-2xl">{c.name}</h2>
                    <p className="text-xs text-ink-400">
                      /{c.slug} · {c.productCount} {c.productCount === 1 ? 'product' : 'products'}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button onClick={() => openEdit(c)} aria-label={`Edit ${c.name}`} className="btn-ghost !p-2">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => setToDelete(c)} aria-label={`Delete ${c.name}`} className="btn-ghost !p-2 hover:!bg-red-50 hover:!text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {c.description && <p className="mt-2 line-clamp-2 text-sm text-ink-500">{c.description}</p>}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => !saving && setEditing(null)} title={editing === 'new' ? 'Add category' : 'Edit category'}>
        <form onSubmit={save} noValidate className="space-y-5">
          <div>
            <label htmlFor="cat-name" className="field-label">
              Name
            </label>
            <input
              id="cat-name"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((f) => ({ ...f, name, ...(slugTouched ? {} : { slug: slugify(name) }) }));
              }}
              className="field"
              autoFocus
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="cat-slug" className="field-label">
              Slug (URL)
            </label>
            <input
              id="cat-slug"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((f) => ({ ...f, slug: slugify(e.target.value) }));
              }}
              className="field"
            />
            {errors.slug && <p className="field-error">{errors.slug}</p>}
          </div>
          <div>
            <label htmlFor="cat-desc" className="field-label">
              Description
            </label>
            <textarea id="cat-desc" rows={3} maxLength={300} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="field" />
          </div>
          <div>
            <span className="field-label">Image</span>
            <ImageUploader value={form.image ? [form.image] : []} onChange={(v) => setForm((f) => ({ ...f, image: v[0] || '' }))} folder="categories" max={1} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditing(null)} disabled={saving} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary min-w-28">
              {saving ? <Spinner /> : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        busy={deleting}
        title="Delete category?"
        message={toDelete ? `“${toDelete.name}” will be removed. ${toDelete.productCount ? `It still has ${toDelete.productCount} product(s), so you will need to move or delete them first.` : 'This cannot be undone.'}` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
