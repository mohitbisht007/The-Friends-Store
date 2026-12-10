import { CloudOff } from 'lucide-react';
import EmptyState from './EmptyState';

export default function ErrorState({ title = 'We could not load this', text = 'Please check your connection and try again.', onRetry }) {
  return (
    <EmptyState
      icon={CloudOff}
      title={title}
      text={text}
      action={
        onRetry && (
          <button onClick={onRetry} className="btn-outline">
            Try again
          </button>
        )
      }
    />
  );
}
