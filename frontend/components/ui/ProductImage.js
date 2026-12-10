'use client';

import Image from 'next/image';
import { useState } from 'react';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/utils';

// Wraps next/image: handles both local (/uploads/…) and Cloudinary URLs, and falls back to a placeholder on error.
export default function ProductImage({ src, alt, sizes = '(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw', className = '', priority = false, fill = true, ...rest }) {
  const [failed, setFailed] = useState(false);
  const finalSrc = failed ? PLACEHOLDER_IMAGE : imageUrl(src);
  // Remote (Cloudinary) images are already optimised by Cloudinary; local uploads are served as-is.
  const unoptimized = /^https?:\/\//.test(finalSrc) || finalSrc.startsWith('/uploads/');

  return (
    <Image
      src={finalSrc}
      alt={alt || ''}
      fill={fill}
      sizes={sizes}
      priority={priority}
      unoptimized={unoptimized}
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
