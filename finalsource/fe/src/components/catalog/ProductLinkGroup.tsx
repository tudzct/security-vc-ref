import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { CatalogProduct } from '../../api/catalog';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export function ProductLinkGroup({ title, products }: { readonly title: string; readonly products: CatalogProduct[] }) {
  if (products.length === 0) return null;
  return <section><h2 className="mb-4 font-semibold uppercase">{title}</h2><div className="space-y-4">{products.map((product) => <ProductLinkCard key={product.id} product={product} />)}</div></section>;
}

function ProductLinkCard({ product }: { readonly product: CatalogProduct }) {
  const [failed, setFailed] = useState(false);
  return <Link to={`/products/${encodeURIComponent(product.slug)}`} className="grid min-h-24 grid-cols-[80px_1fr] gap-4 rounded border border-[#e4e7e9] bg-white p-3 hover:border-[#fa8232]" aria-label={`View ${product.name}`}>
    {failed ? <span className="flex items-center justify-center bg-[#f2f4f5] text-xs text-[#77878f]">No image</span> : <img src={product.imageUrl} alt="" className="h-20 w-20 object-contain" onError={() => setFailed(true)} />}
    <span className="min-w-0"><span className="line-clamp-2 text-sm leading-5">{product.name}</span><span className="mt-2 block font-semibold text-[#2da5f3]">{currency.format(product.price / 100)}</span></span>
  </Link>;
}
