import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  readonly label: string;
  readonly to?: string;
}

export function RecoveryBreadcrumb({ items }: { readonly items: readonly BreadcrumbItem[] }) {
  return <div className="bg-[#f2f4f5]"><nav aria-label="Breadcrumb" className="mx-auto flex min-h-[72px] max-w-[1320px] items-center gap-2 overflow-x-auto px-4 text-sm text-[#5f6c72] xl:px-0"><Link to="/" aria-label="Home">⌂</Link><Link to="/">Home</Link>{items.map((item, index) => <span className="contents" key={`${item.label}-${index}`}><span aria-hidden>›</span>{item.to ? <Link to={item.to}>{item.label}</Link> : <span className="font-medium text-[#2da5f3]" aria-current="page">{item.label}</span>}</span>)}</nav></div>;
}

export function RecoveryCard({ children }: { readonly children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[424px] rounded border border-[#e4e7e9] bg-white p-8 shadow-[0_8px_40px_rgba(0,0,0,.12)]">{children}</div>;
}

export const recoveryInputClass = 'h-11 w-full rounded-sm border border-[#e4e7e9] bg-white px-3 text-sm outline-none transition focus:border-[#fa8232] focus:ring-2 focus:ring-[#fa8232]/20 disabled:bg-[#f2f4f5]';
