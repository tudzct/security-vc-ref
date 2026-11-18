import { Link } from 'react-router-dom';

export function HelpBreadcrumb({ current }: { readonly current: string }) {
  return <div className="border-b border-[#e4e7e9] bg-[#f2f4f5] font-public-sans text-sm text-[#5f6c72]">
    <div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-2 px-4 xl:px-0">
      <Link className="hover:text-[#fa8232]" to="/">Home</Link><span aria-hidden>›</span>
      <span className="text-[#2da5f3]">{current}</span>
    </div>
  </div>;
}
