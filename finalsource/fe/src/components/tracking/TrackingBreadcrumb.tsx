import { Link } from 'react-router-dom';

export function TrackingBreadcrumb({ details = false }: { readonly details?: boolean }) {
  return <nav className="bg-[#f2f4f5]" aria-label="Breadcrumb">
    <div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-3 px-4 text-sm text-[#5f6c72] xl:px-0">
      <Link to="/">⌂ Home</Link><span aria-hidden>›</span><span>Pages</span><span aria-hidden>›</span>
      {details ? <><Link to="/track-order">Track Order</Link><span aria-hidden>›</span><span className="text-[#2da5f3]">Details</span></>
        : <span className="text-[#2da5f3]">Track Order</span>}
    </div>
  </nav>;
}
