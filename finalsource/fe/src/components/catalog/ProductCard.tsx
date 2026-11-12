import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { CatalogProduct } from '../../api/catalog';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export function ProductCard({ product }: { readonly product: CatalogProduct }) {
  const [failed, setFailed] = useState(false);
  const stars = product.ratingAverage === null ? 0 : Math.round(product.ratingAverage);
  return <article className="relative flex min-h-[320px] flex-col border border-[#e4e7e9] bg-white p-4">
    {product.badge && <span className={`absolute left-3 top-3 z-10 rounded-sm px-2.5 py-1 text-xs font-semibold text-white ${product.badge === 'SALE' ? 'bg-[#2db224]' : product.badge.includes('DEAL') ? 'bg-[#2da5f3]' : product.badge.includes('OFF') ? 'bg-[#ebc80c] text-[#191c1f]' : 'bg-[#ee5858]'}`}>{product.badge}</span>}
    <Link to={`/products/${encodeURIComponent(product.slug)}`} className="mb-4 flex h-[172px] items-center justify-center bg-white" aria-label={`View ${product.name}`}>
      {failed ? <div className="flex h-full w-full items-center justify-center bg-[#f2f4f5] text-center text-sm text-[#77878f]" role="img" aria-label={`${product.name} image unavailable`}>Image unavailable</div>
        : <img className="h-full w-full object-contain" src={product.imageUrl} alt={product.name} onError={() => setFailed(true)}/>} 
    </Link>
    <div className="mb-1 flex items-center gap-1 text-xs" aria-label={`${product.ratingAverage ?? 0} out of 5 stars, ${product.reviewCount} reviews`}><span className="tracking-[-1px] text-[#fa8232]">{'★'.repeat(stars)}<span className="text-[#e4e7e9]">{'★'.repeat(5-stars)}</span></span><span className="text-[#77878f]">({product.reviewCount})</span></div>
    <h2 className="line-clamp-2 min-h-10 text-sm leading-5 text-[#191c1f]" title={product.name}><Link to={`/products/${encodeURIComponent(product.slug)}`} className="hover:text-[#2da5f3]">{product.name}</Link></h2>
    <div className="mt-auto flex items-center gap-2 font-semibold text-[#2da5f3]">{product.compareAtPrice !== null && <span className="text-sm font-normal text-[#929fa5] line-through">{currency.format(product.compareAtPrice/100)}</span>}<span>{currency.format(product.price/100)}</span></div>
  </article>;
}
