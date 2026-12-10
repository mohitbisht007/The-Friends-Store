import { Star } from 'lucide-react';

export default function Stars({ value = 0, size = 16, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          width={size}
          height={size}
          className={n <= Math.round(value) ? 'fill-[#C9A24E] text-[#C9A24E]' : 'fill-transparent text-ink-300'}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}
