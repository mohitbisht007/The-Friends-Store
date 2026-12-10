'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import Stars from '@/components/ui/Stars';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatDate, initials } from '@/lib/utils';

export default function ProductReviews({ productId }) {
  const { user } = useAuth();
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/reviews', { params: { product: productId, limit: 20 } });
      setReviews(data.reviews);
    } catch (_) {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error('Please choose a star rating.');
    if (comment.trim().length < 5) return toast.error('Please write a few words about your experience.');
    setSubmitting(true);
    try {
      await api.post('/reviews', { product: productId, rating, comment });
      setSubmitted(true);
      setRating(0);
      setComment('');
      toast.success('Thank you! Your review will appear once approved.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section-y">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow">Reviews</p>
          <h2 className="mt-3 text-4xl">Share your experience</h2>

          {!user ? (
            <p className="mt-4 text-ink-500">
              <Link href={`/login?next=${encodeURIComponent(typeof window !== 'undefined' ? window.location.pathname : '/shop')}`} className="font-medium text-ink underline underline-offset-4 hover:text-rose">
                Sign in
              </Link>{' '}
              to leave a review.
            </p>
          ) : submitted ? (
            <p className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">Thanks for your review! It will be visible once our team approves it.</p>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <span className="field-label">Your rating</span>
                <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)} className="p-0.5">
                      <Star className={`h-7 w-7 transition ${n <= rating ? 'fill-[#C9A24E] text-[#C9A24E]' : 'text-ink-300 hover:text-[#C9A24E]'}`} strokeWidth={1.5} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="review-comment" className="field-label">
                  Your review
                </label>
                <textarea id="review-comment" rows={4} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} className="field" placeholder="What did you love about it?" />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? <Spinner /> : 'Submit review'}
              </button>
            </form>
          )}
        </div>

        <div>
          {loading ? (
            <div className="flex justify-center py-10">
              <Spinner className="h-6 w-6 text-ink-400" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink/15 p-10 text-center text-ink-500">No reviews yet – be the first to share your thoughts.</div>
          ) : (
            <ul className="space-y-5">
              {reviews.map((r) => (
                <li key={r._id} className="rounded-3xl border border-ink/5 bg-white p-6 shadow-soft">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-blush-200 text-xs font-medium">
                      {r.reviewerImage || r.user?.profileImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.reviewerImage || r.user?.profileImage} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                      ) : (
                        initials(r.reviewerName || r.user?.name)
                      )}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{r.reviewerName || r.user?.name || 'Customer'}</p>
                      <p className="text-xs text-ink-400">{formatDate(r.createdAt)}</p>
                    </div>
                    <Stars value={r.rating} size={14} />
                  </div>
                  <p className="mt-4 text-[15px] leading-relaxed text-ink-700">{r.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
