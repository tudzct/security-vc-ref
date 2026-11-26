import { useEffect, useState } from 'react';

export function BlogImage({ src, alt, className }: { readonly src: string | null; readonly alt: string; readonly className: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) return <div className={`${className} flex items-center justify-center bg-[#f2f4f5] px-4 text-center text-sm text-[#5f6c72]`} role="img" aria-label={`${alt} (image unavailable)`}>Image unavailable</div>;
  return <img className={className} src={src} alt={alt} onError={() => setFailed(true)} />;
}
