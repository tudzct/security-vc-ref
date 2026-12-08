import { Link } from 'react-router-dom';

const items = [
  { label: 'Dashboard', to: '/account/dashboard', icon: '▱' },
  { label: 'Order History', to: '/account/orders', icon: '▤' },
  { label: 'Track Order', to: '/track-order', icon: '⌖' },
  { label: 'Shopping Cart', to: '/cart', icon: '⌑' },
  { label: 'Wishlist', to: '/wishlist', icon: '♡' },
  { label: 'Compare', to: '/compare', icon: '↔' },
  { label: 'Cards & Address', icon: '▣' },
  { label: 'Browsing History', to: '/account/browsing-history', icon: '◷' },
  { label: 'Setting', to: '/account/settings', icon: '⚙' },
  { label: 'Log-out', icon: '⇥' },
] as const;

export function AccountSidebar({ active }: { active: 'Browsing History' | 'Setting' | 'Order History' }) {
  return <aside className="account-sidebar" aria-label="Account navigation">
    {items.map((item) => {
      const isActive = item.label === active;
      if (!('to' in item)) {
        return <button className="account-sidebar-item account-sidebar-disabled" disabled key={item.label} title="Available in a separate account feature.">
          <span aria-hidden="true">{item.icon}</span>{item.label}
        </button>;
      }
      return <Link className={`account-sidebar-item${isActive ? ' account-sidebar-active' : ''}`} key={item.label} to={item.to} aria-current={isActive ? 'page' : undefined}>
        <span aria-hidden="true">{item.icon}</span>{item.label}
      </Link>;
    })}
  </aside>;
}
