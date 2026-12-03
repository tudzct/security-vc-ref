import { Link } from 'react-router-dom';

type Props = { active: 'settings' | 'browsing-history' };

export function AccountNavigation({ active }: Props) {
  const links = [
    { label: 'Dashboard', to: '/account/dashboard' },
    { label: 'Order History' },
    { label: 'Track Order', to: '/track-order' },
    { label: 'Shopping Cart', to: '/cart' },
    { label: 'Wishlist', to: '/wishlist' },
    { label: 'Compare', to: '/compare' },
    { label: 'Cards & Address' },
    { label: 'Browsing History', to: '/account/browsing-history', key: 'browsing-history' },
    { label: 'Setting', to: '/account/settings', key: 'settings' },
    { label: 'Log-out' },
  ];
  return <nav aria-label="Account navigation" className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white p-2">
    {links.map((item) => {
      if (!item.to) return <span key={item.label} aria-disabled="true" className="flex min-h-10 items-center px-3 text-sm text-[#77878f]">{item.label}</span>;
      const current = item.key === active;
      return <Link key={item.label} to={item.to} aria-current={current ? 'page' : undefined} className={'flex min-h-10 items-center rounded-[2px] px-3 text-sm ' + (current ? 'bg-[#fa8232] font-semibold text-white' : 'text-[#5f6c72] hover:bg-[#f2f4f5]')}>{item.label}</Link>;
    })}
  </nav>;
}
