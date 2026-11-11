import type { ReactNode } from 'react';

export function CatalogPagination({ page, totalPages, disabled, onPage }: { readonly page: number; readonly totalPages: number; readonly disabled: boolean; readonly onPage: (page: number) => void }) {
  if (totalPages === 0) return null;
  const start = Math.max(1, Math.min(page - 2, Math.max(1, totalPages - 5)));
  const pages = Array.from({ length: Math.min(6, totalPages - start + 1) }, (_, index) => start + index);
  return <nav aria-label="Product result pages" className="mt-10 flex items-center justify-center gap-2">
    <PageButton label="Previous page" disabled={disabled || page === 1} onClick={() => onPage(page-1)}>←</PageButton>
    {pages.map((value) => <PageButton key={value} label={`Page ${value}`} active={value===page} disabled={disabled} onClick={() => onPage(value)}>{String(value).padStart(2,'0')}</PageButton>)}
    <PageButton label="Next page" disabled={disabled || page === totalPages} onClick={() => onPage(page+1)}>→</PageButton>
  </nav>;
}
function PageButton({ children, label, active=false, disabled, onClick }: { readonly children: ReactNode; readonly label: string; readonly active?: boolean; readonly disabled: boolean; readonly onClick: () => void }) {
  return <button type="button" aria-label={label} aria-current={active?'page':undefined} disabled={disabled} onClick={onClick} className={`flex h-10 min-w-10 items-center justify-center rounded-full border px-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${active?'border-[#fa8232] bg-[#fa8232] text-white':'border-[#e4e7e9] bg-white text-[#191c1f] hover:border-[#fa8232] hover:text-[#fa8232]'}`}>{children}</button>;
}
