export default function SectionHeading({ eyebrow, title, text, align = 'center', light = false }) {
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left';
  return (
    <div className={`mb-10 max-w-2xl sm:mb-14 ${alignment}`}>
      {eyebrow && <p className={`eyebrow ${light ? '!text-blush-300' : ''}`}>{eyebrow}</p>}
      <h2 className={`mt-3 text-4xl leading-[1.1] sm:text-5xl ${light ? '!text-cream-50' : ''}`}>{title}</h2>
      {text && <p className={`mt-4 text-base leading-relaxed ${light ? 'text-cream-50/70' : 'text-ink-500'}`}>{text}</p>}
    </div>
  );
}
