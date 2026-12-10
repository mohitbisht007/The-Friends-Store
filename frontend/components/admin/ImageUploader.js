'use client';

import { useRef, useState } from 'react';
import { ImagePlus, X, ArrowLeft, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import ProductImage from '@/components/ui/ProductImage';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';

/**
 * Uploads images to the API (Cloudinary, or local disk when Cloudinary is not configured).
 * `value` is an array of image URLs; `max` = 1 turns it into a single-image picker.
 * The first image is the main/cover image – use the arrows to reorder.
 */
export default function ImageUploader({ value = [], onChange, folder = 'products', max = 8 }) {
  const toast = useToast();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const pick = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const room = max - value.length;
    if (room <= 0) return toast.error(`You can add up to ${max} image${max > 1 ? 's' : ''}.`);
    const chosen = files.slice(0, room);
    if (files.length > room) toast.error(`Only ${room} more image${room > 1 ? 's' : ''} allowed – extra files were skipped.`);

    const tooBig = chosen.find((f) => f.size > 5 * 1024 * 1024);
    if (tooBig) return toast.error(`“${tooBig.name}” is larger than 5 MB.`);

    const form = new FormData();
    chosen.forEach((f) => form.append('images', f));
    setUploading(true);
    try {
      const { data } = await api.post(`/admin/upload?folder=${folder}`, form);
      onChange(max === 1 ? data.urls.slice(0, 1) : [...value, ...data.urls]);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Upload failed. Please try again.'));
    } finally {
      setUploading(false);
    }
  };

  const remove = (i) => onChange(value.filter((_, idx) => idx !== i));
  const move = (i, dir) => {
    const next = [...value];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((url, i) => (
          <div key={url} className="group relative aspect-square overflow-hidden rounded-2xl bg-cream-200">
            <ProductImage src={url} alt={`Image ${i + 1}`} sizes="160px" className="object-cover" />
            {i === 0 && max > 1 && <span className="badge absolute left-2 top-2 bg-ink text-cream-50">Cover</span>}
            <button type="button" onClick={() => remove(i)} aria-label="Remove image" className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-ink shadow-soft hover:text-red-600">
              <X className="h-4 w-4" />
            </button>
            {max > 1 && value.length > 1 && (
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/60 to-transparent p-1.5 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier" className="rounded-full bg-white/90 p-1 disabled:opacity-30">
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move later" className="rounded-full bg-white/90 p-1 disabled:opacity-30">
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-ink/15 text-ink-400 transition hover:border-ink hover:text-ink disabled:opacity-60"
          >
            {uploading ? <Spinner className="h-6 w-6" /> : <ImagePlus className="h-6 w-6" strokeWidth={1.4} />}
            <span className="text-xs">{uploading ? 'Uploading…' : 'Add image'}</span>
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple={max > 1} onChange={pick} className="hidden" />
      <p className="mt-2 text-xs text-ink-400">JPG, PNG or WebP · up to 5 MB each{max > 1 ? ` · up to ${max} images` : ''}</p>
    </div>
  );
}
