import { Gift } from 'lucide-react';

export default function EmptyState({ icon: Icon = Gift, title, text, action }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blush-100 text-rose">
        <Icon className="h-9 w-9" strokeWidth={1.3} />
      </div>
      <h3 className="font-display text-3xl">{title}</h3>
      {text && <p className="mt-2 text-[15px] leading-relaxed text-ink-500">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
