import { useState } from 'react';

export function ProductImage({ url, name, neutral = false }: { url: string; name: string; neutral?: boolean }) {
  const [failed, setFailed] = useState(false);
  const src = /^\/images\/products\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(url) && !url.includes('..') ? url : '';
  if (src && !failed) {
    return <img src={src} alt={name} className="max-h-full max-w-full object-contain" onError={() => setFailed(true)} />;
  }
  return <span role="img" aria-label={`Image unavailable: ${name}`}
    className={neutral ? 'grid h-full w-full place-items-center bg-[#f2f4f5] text-sm text-[#5f6c72]' : 'text-gray-400'}>
    Image unavailable
  </span>;
}
