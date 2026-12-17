import { Link } from 'react-router-dom';
import type { HistoryEntry } from '../../api/browsingHistory';
import { ProductImage } from '../catalog/ProductImage';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 });
const dateHeading = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });

function HistoryCard({ entry }: { entry: HistoryEntry }) {
  const product = entry.product;
  const name = product?.name ?? entry.savedName;
  const image = product?.imageUrl ?? entry.savedImageUrl ?? '';
  const picture = <div className="-mb-[13px] flex h-[202px] -translate-y-[13px] items-center justify-center">
    <ProductImage key={image} url={image} name={name} neutral />
  </div>;
  if (!product) return <article className="px-4 py-3">
    {picture}<p className="mt-3 text-sm">{name}</p>
    <span className="text-xs font-semibold text-[#5f6c72]">Unavailable</span>
  </article>;

  const rating = Math.round(product.ratingAverage ?? 0);
  const badge = product.badge?.toUpperCase();
  const badgeColor = badge === 'HOT' ? 'bg-[#ee5858]' : badge === 'BEST DEALS' ? 'bg-[#2da5f3]'
    : badge === 'SALE' ? 'bg-[#2db324]' : badge === 'SOLD OUT' ? 'bg-[#929fa5]'
      : badge?.endsWith('% OFF') ? 'bg-[#efd33d] text-[#191c1f]' : 'bg-[#fa8232]';
  return <article className="relative h-[320px] min-w-0 px-4 py-3">
    <Link to={`/products/${encodeURIComponent(product.slug)}`} className="block focus-visible:outline-[#fa8232]" aria-label={name}>
      {badge && <span className={`absolute left-3 top-3 z-10 rounded-sm px-2.5 py-1.5 text-xs font-semibold text-white ${badgeColor}`}>{badge}</span>}
      {picture}
      <div className="mt-2 flex items-center gap-1 text-xs text-[#77878f]" aria-label={`${product.ratingAverage ?? 0} out of 5, ${product.reviewCount} reviews`}>
        <span className="flex items-center" aria-hidden="true">{Array.from({ length: 5 }, (_, index) =>
          <img key={index} width={16} height={16} src={index < rating ? '/design/uc004/rating-star.svg' : '/design/uc014/star-empty.svg'} alt="" />
        )}</span>
        <span aria-hidden="true">({product.reviewCount})</span>
      </div>
      <p className="mt-1 line-clamp-2 text-sm leading-5">{name}</p>
      <p className="mt-2 text-sm font-semibold text-[#2da5f3]">
        {product.compareAtPrice !== null && <del className="mr-1 font-normal text-[#929fa5]">{currency.format(product.compareAtPrice / 100)}</del>}
        {currency.format(product.price / 100)}
      </p>
    </Link>
  </article>;
}

export function HistoryGroups({ entries }: { entries: HistoryEntry[] }) {
  const groups = new Map<string, HistoryEntry[]>();
  for (const entry of entries) {
    const group = groups.get(entry.viewDate);
    if (group) group.push(entry);
    else groups.set(entry.viewDate, [entry]);
  }
  return <div className="space-y-6">
    {[...groups].map(([date, group]) => <section key={date} className="rounded-[4px] border border-[#e4e7e9]" aria-labelledby={`history-day-${date}`}>
      <h2 id={`history-day-${date}`} className="border-b border-[#e4e7e9] px-6 py-4 text-sm font-medium uppercase">
        <time dateTime={date}>{dateHeading.format(new Date(`${date}T00:00:00Z`)).replace(/ (\d{4})$/, ', $1')}</time>
      </h2>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 mx-3 my-6 overflow-hidden">
        {group.map(entry => <div key={entry.id} className="bg-white border-r border-[#e4e7e9] last:border-r-0"><HistoryCard entry={entry} /></div>)}
        {Array.from({ length: (4 - group.length % 4) % 4 }, (_, index) =>
          <div key={`pad-${index}`} aria-hidden="true" className="hidden bg-white xl:block" />)}
      </div>
    </section>)}
  </div>;
}
