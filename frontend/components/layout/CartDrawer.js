'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { X, Minus, Plus, Trash2, ShoppingBag, MessageCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import ProductImage from '@/components/ui/ProductImage';
import { formatPrice, productUrl, whatsappLink } from '@/lib/utils';
import { SITE } from '@/lib/config';

export default function CartDrawer() {
  const { items, open, closeCart, setQty, removeItem, subtotal, count } = useCart();

  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && closeCart();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, closeCart]);

  if (!open) return null;

  const orderMessage = () => {
    const lines = items.map((i) => `• ${i.name} × ${i.qty} – ${formatPrice(i.price * i.qty)}`);
    return `Hello ${SITE.name}! I would like to order:\n\n${lines.join('\n')}\n\nTotal: ${formatPrice(subtotal)}\n\nPlease confirm availability, delivery and payment details.`;
  };

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="absolute inset-0 animate-fade-in bg-ink/50 backdrop-blur-sm" onClick={closeCart} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md animate-slide-in flex-col bg-cream-50 shadow-lift">
        <header className="flex items-center justify-between border-b border-ink/5 px-6 py-5">
          <h2 className="font-display text-3xl">
            Your Cart <span className="text-lg text-ink-400">({count})</span>
          </h2>
          <button onClick={closeCart} aria-label="Close cart" className="btn-ghost !p-2">
            <X className="h-5 w-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blush-100 text-rose">
              <ShoppingBag className="h-8 w-8" strokeWidth={1.3} />
            </div>
            <p className="font-display text-2xl">Your cart is empty</p>
            <p className="mt-1 text-sm text-ink-500">Find a hamper someone will love.</p>
            <Link href="/shop" onClick={closeCart} className="btn-primary mt-6">
              Browse hampers
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-ink/5 overflow-y-auto px-6">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-5">
                  <Link href={productUrl(item)} onClick={closeCart} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-200">
                    <ProductImage src={item.image} alt={item.name} sizes="80px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href={productUrl(item)} onClick={closeCart} className="font-display text-lg leading-snug hover:text-rose">
                      {item.name}
                    </Link>
                    <p className="text-sm text-ink-500">{formatPrice(item.price)}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-full border border-ink/15">
                        <button onClick={() => setQty(item.id, item.qty - 1)} aria-label="Decrease quantity" className="p-2 hover:text-rose">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm">{item.qty}</span>
                        <button onClick={() => setQty(item.id, item.qty + 1)} aria-label="Increase quantity" className="p-2 hover:text-rose">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`} className="p-2 text-ink-400 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-medium">{formatPrice(item.price * item.qty)}</p>
                </li>
              ))}
            </ul>

            <footer className="border-t border-ink/5 bg-white px-6 py-5">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-ink-500">Subtotal</span>
                <span className="font-display text-2xl">{formatPrice(subtotal)}</span>
              </div>
              <p className="mb-4 text-xs text-ink-400">Delivery and customisation are confirmed with you on WhatsApp.</p>
              <a href={whatsappLink(orderMessage())} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                <MessageCircle className="h-4 w-4" />
                Order on WhatsApp
              </a>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
