import { useState } from 'react';
import type { ProductImage } from '../../api/catalog';

interface Props {
  readonly images: ProductImage[];
  readonly activeIndex: number;
  readonly productName: string;
  readonly onActiveIndex: (index: number) => void;
}

export function ProductDetailGallery({ images, activeIndex, productName, onActiveIndex }: Props) {
  const [failedIds, setFailedIds] = useState<Set<string>>(new Set());
  const active = images[activeIndex];
  const markFailed = (id: string) => setFailedIds((current) => new Set(current).add(id));

  return <section aria-label={`${productName} image gallery`}>
    <div className="flex h-[464px] items-center justify-center rounded border border-[#e4e7e9] bg-white p-8">
      {!active || failedIds.has(active.id)
        ? <div className="flex h-full w-full items-center justify-center bg-[#f2f4f5] text-center text-sm text-[#77878f]" role="img" aria-label={`${productName} image unavailable`}>Image unavailable</div>
        : <img className="h-full w-full object-contain" src={active.url} alt={active.alt} onError={() => markFailed(active.id)} />}
    </div>
    {images.length > 0 && <div className="relative mt-6 flex items-center gap-3">
      {images.length > 1 && <button type="button" aria-label="Previous product image" disabled={activeIndex === 0} onClick={() => onActiveIndex(activeIndex - 1)} className="absolute -left-5 z-10 flex size-12 items-center justify-center rounded-full bg-[#fa8232] text-2xl text-white shadow disabled:cursor-not-allowed disabled:opacity-35">←</button>}
      <div className="grid w-full grid-cols-6 gap-3">
        {images.map((image, index) => <button key={image.id} type="button" aria-label={`Show image ${index + 1}: ${image.alt}`} aria-current={index === activeIndex ? 'true' : undefined} onClick={() => onActiveIndex(index)} className={`h-24 overflow-hidden rounded border bg-white p-2 ${index === activeIndex ? 'border-2 border-[#fa8232]' : 'border-[#e4e7e9]'}`}>
          {failedIds.has(image.id) ? <span className="flex h-full items-center justify-center text-xs text-[#77878f]">Unavailable</span> : <img className="h-full w-full object-contain" src={image.url} alt="" onError={() => markFailed(image.id)} />}
        </button>)}
      </div>
      {images.length > 1 && <button type="button" aria-label="Next product image" disabled={activeIndex === images.length - 1} onClick={() => onActiveIndex(activeIndex + 1)} className="absolute -right-5 z-10 flex size-12 items-center justify-center rounded-full bg-[#fa8232] text-2xl text-white shadow disabled:cursor-not-allowed disabled:opacity-35">→</button>}
    </div>}
  </section>;
}
