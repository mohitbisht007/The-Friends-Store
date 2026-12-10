
'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Plus, Pencil, Trash2, ArrowUp, ArrowDown, Save, X, Eye,
} from 'lucide-react';

import api, { getErrorMessage } from '@/lib/api';
import ImageUploader from '@/components/admin/ImageUploader';
import ProductImage from '@/components/ui/ProductImage';
import { PageHeader } from '@/components/admin/ui';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';

const EMPTY_SLIDE = {
  eyebrow: '',
  title: '',
  highlight: '',
  description: '',
  desktopImage: '',
  mobileImage: '',
  primaryButtonText: 'Shop Now',
  primaryButtonLink: '/shop',
  secondaryButtonText: '',
  secondaryButtonLink: '',
  active: true,
  order: 0,
};

const EMPTY_FORM = {
  autoplay: true,
  interval: 5000,
};

export default function AdminHomepage() {
  const toast = useToast();

  const [slides, setSlides] = useState([]);
  const [settings, setSettings] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(null);
  const [slideForm, setSlideForm] = useState(EMPTY_SLIDE);

  const loadSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings/homepage');
      const hero = data.settings?.hero || {};

      setSlides(
        (hero.slides || [])
          .map((slide) => ({ ...EMPTY_SLIDE, ...slide }))
          .sort((a, b) => a.order - b.order)
      );

      setSettings({
        autoplay: hero.autoplay ?? true,
        interval: hero.interval ?? 5000,
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load banners.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateSlide = (field, value) => {
    setSlideForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const openNewSlide = () => {
    setEditing('new');
    setSlideForm({
      ...EMPTY_SLIDE,
      order: slides.length,
    });
  };

  const openEditSlide = (index) => {
    setEditing(index);
    setSlideForm({ ...slides[index] });
  };

  const closeEditor = () => {
    setEditing(null);
    setSlideForm(EMPTY_SLIDE);
  };

  const saveSlide = (e) => {
    e.preventDefault();

    if (!slideForm.title.trim()) {
      toast.error('Please enter a banner heading.');
      return;
    }

    if (!slideForm.desktopImage) {
      toast.error('Please upload a desktop banner image.');
      return;
    }

    let updated;

    if (editing === 'new') {
      updated = [...slides, { ...slideForm, order: slides.length }];
    } else {
      updated = slides.map((slide, index) =>
        index === editing ? { ...slideForm, order: index } : slide
      );
    }

    setSlides(updated);
    closeEditor();
    toast.success('Banner added to the list. Remember to save all changes.');
  };

  const deleteSlide = (index) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;

    const updated = slides
      .filter((_, i) => i !== index)
      .map((slide, i) => ({ ...slide, order: i }));

    setSlides(updated);
    toast.success('Banner removed. Save changes to confirm.');
  };

  const toggleSlide = (index) => {
    setSlides((current) =>
      current.map((slide, i) =>
        i === index ? { ...slide, active: !slide.active } : slide
      )
    );
  };

  const moveSlide = (index, direction) => {
    const destination = index + direction;

    if (destination < 0 || destination >= slides.length) return;

    const updated = [...slides];
    [updated[index], updated[destination]] = [
      updated[destination],
      updated[index],
    ];

    setSlides(
      updated.map((slide, i) => ({ ...slide, order: i }))
    );
  };

  const saveAllSettings = async () => {
    setSaving(true);

    try {
      await api.put('/settings/homepage', {
        hero: {
          ...settings,
          slides: slides.map((slide, index) => ({
            ...slide,
            order: index,
          })),
        },
      });

      toast.success('Homepage banners saved successfully.');
      await loadSettings();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save banners.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Homepage Banners"
        text="Create and manage your homepage campaigns."
        action={
          <button
            type="button"
            onClick={openNewSlide}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" />
            Add Banner
          </button>
        }
      />

      {/* Carousel settings */}
      <section className="card space-y-5 p-5 sm:p-7">
        <div>
          <h2 className="text-2xl">Carousel settings</h2>
          <p className="mt-1 text-sm text-ink-500">
            Control how your banners rotate on the homepage.
          </p>
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={settings.autoplay}
            onChange={(e) =>
              setSettings((current) => ({
                ...current,
                autoplay: e.target.checked,
              }))
            }
            className="h-4 w-4 accent-ink"
          />
          <span className="text-sm font-medium">
            Automatically rotate banners
          </span>
        </label>

        <div className="max-w-xs">
          <label className="field-label">Slide interval (seconds)</label>
          <input
            type="number"
            min="3"
            max="30"
            className="field"
            value={settings.interval / 1000}
            onChange={(e) =>
              setSettings((current) => ({
                ...current,
                interval: Math.max(
                  3000,
                  Math.min(30000, Number(e.target.value || 5) * 1000)
                ),
              }))
            }
          />
        </div>
      </section>

      {/* Banner list */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl">Your banners</h2>
            <p className="text-sm text-ink-500">
              {slides.length} banner(s) configured
            </p>
          </div>
        </div>

        {slides.length === 0 && (
          <div className="card p-10 text-center">
            <Eye className="mx-auto mb-3 h-8 w-8 text-ink-300" />
            <h3 className="text-xl">No banners yet</h3>
            <p className="mt-2 text-sm text-ink-500">
              Add your first campaign banner to get started.
            </p>
            <button
              type="button"
              onClick={openNewSlide}
              className="btn-primary mt-5"
            >
              <Plus className="h-4 w-4" />
              Create first banner
            </button>
          </div>
        )}

        {slides.map((slide, index) => (
          <div
            key={`${index}-${slide.title}`}
            className="card flex flex-col gap-4 p-4 sm:flex-row"
          >
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-cream-200 sm:w-64 sm:shrink-0">
              <ProductImage
                src={slide.desktopImage}
                alt={slide.title}
                sizes="256px"
                className="object-cover"
              />
              <span className="absolute left-2 top-2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium">
                Banner {index + 1}
              </span>
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-medium">{slide.title}</h3>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      slide.active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-cream-200 text-ink-500'
                    }`}
                  >
                    {slide.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-500">
                  {slide.eyebrow || 'No eyebrow text'}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-ink-600">
                  {slide.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditSlide(index)}
                  className="btn-outline btn-sm"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => toggleSlide(index)}
                  className="btn-outline btn-sm"
                >
                  {slide.active ? 'Deactivate' : 'Activate'}
                </button>

                <button
                  type="button"
                  onClick={() => moveSlide(index, -1)}
                  disabled={index === 0}
                  className="btn-outline btn-sm"
                  aria-label="Move banner up"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => moveSlide(index, 1)}
                  disabled={index === slides.length - 1}
                  className="btn-outline btn-sm"
                  aria-label="Move banner down"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => deleteSlide(index)}
                  className="btn-outline btn-sm text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Slide editor */}
      {editing !== null && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-5">
          <div className="max-h-[95vh] w-full overflow-y-auto rounded-t-3xl bg-cream-50 p-5 sm:max-w-3xl sm:rounded-3xl sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-3xl">
                  {editing === 'new' ? 'Add Banner' : 'Edit Banner'}
                </h2>
                <p className="text-sm text-ink-500">
                  Configure your campaign content and images.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditor}
                className="btn-ghost !p-2"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveSlide} className="space-y-6">
              <div>
                <label className="field-label">Small heading / Eyebrow</label>
                <input
                  className="field"
                  value={slideForm.eyebrow}
                  onChange={(e) => updateSlide('eyebrow', e.target.value)}
                  placeholder="The Christmas Collection"
                />
              </div>

              <div>
                <label className="field-label">Main heading</label>
                <input
                  className="field"
                  required
                  value={slideForm.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  placeholder="Make Christmas"
                />
              </div>

              <div>
                <label className="field-label">Highlighted heading</label>
                <input
                  className="field"
                  value={slideForm.highlight}
                  onChange={(e) => updateSlide('highlight', e.target.value)}
                  placeholder="Magical."
                />
              </div>

              <div>
                <label className="field-label">Description</label>
                <textarea
                  className="field"
                  rows={4}
                  value={slideForm.description}
                  onChange={(e) => updateSlide('description', e.target.value)}
                  placeholder="Write your campaign description..."
                />
              </div>

              <div>
                <label className="field-label">Desktop banner image</label>
                <ImageUploader
                  value={slideForm.desktopImage ? [slideForm.desktopImage] : []}
                  onChange={(images) =>
                    updateSlide('desktopImage', images[0] || '')
                  }
                  folder="homepage"
                  max={1}
                />
              </div>

              <div>
                <label className="field-label">Mobile banner image (optional)</label>
                <ImageUploader
                  value={slideForm.mobileImage ? [slideForm.mobileImage] : []}
                  onChange={(images) =>
                    updateSlide('mobileImage', images[0] || '')
                  }
                  folder="homepage"
                  max={1}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-3">
                  <h3 className="font-medium">Primary button</h3>
                  <div>
                    <label className="field-label">Button text</label>
                    <input
                      className="field"
                      value={slideForm.primaryButtonText}
                      onChange={(e) =>
                        updateSlide('primaryButtonText', e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <label className="field-label">Button link</label>
                    <input
                      className="field"
                      value={slideForm.primaryButtonLink}
                      onChange={(e) =>
                        updateSlide('primaryButtonLink', e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-medium">Secondary button</h3>
                  <div>
                    <label className="field-label">Button text</label>
                    <input
                      className="field"
                      value={slideForm.secondaryButtonText}
                      onChange={(e) =>
                        updateSlide('secondaryButtonText', e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <label className="field-label">Button link</label>
                    <input
                      className="field"
                      value={slideForm.secondaryButtonLink}
                      onChange={(e) =>
                        updateSlide('secondaryButtonLink', e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={slideForm.active}
                  onChange={(e) => updateSlide('active', e.target.checked)}
                  className="h-4 w-4 accent-ink"
                />
                <span className="text-sm font-medium">
                  This banner is active
                </span>
              </label>

              <div className="flex justify-end gap-3 border-t border-ink/10 pt-5">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save className="h-4 w-4" />
                  Add to banner list
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Save all */}
      <div className="sticky bottom-4 z-20 flex justify-end">
        <button
          type="button"
          onClick={saveAllSettings}
          disabled={saving}
          className="btn-primary min-w-44 shadow-lift"
        >
          {saving ? <Spinner /> : <><Save className="h-4 w-4" /> Save all changes</>}
        </button>
      </div>
    </div>
  );
}
