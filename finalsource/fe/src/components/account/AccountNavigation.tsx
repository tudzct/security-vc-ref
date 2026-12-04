import { Link } from 'react-router-dom';
import dashboardIcon from '../../assets/uc015/account-navigation/dashboard.svg';
import orderHistoryIcon from '../../assets/uc015/account-navigation/order-history.svg';
import trackOrderIcon from '../../assets/uc015/account-navigation/track-order.svg';
import shoppingCartIcon from '../../assets/uc015/account-navigation/shopping-cart.svg';
import wishlistIcon from '../../assets/uc015/account-navigation/wishlist.svg';
import compareIcon from '../../assets/uc015/account-navigation/compare.svg';
import cardsAddressIcon from '../../assets/uc015/account-navigation/cards-address.svg';
import browsingHistoryIcon from '../../assets/uc015/account-navigation/browsing-history.svg';
import settingsIcon from '../../assets/uc015/account-navigation/settings.svg';
import logoutIcon from '../../assets/uc015/account-navigation/logout.svg';

type Props = { active: 'settings' | 'browsing-history' | 'order-history' };

const links = [
  { label: 'Dashboard', to: '/account/dashboard', icon: dashboardIcon },
  { label: 'Order History', to: '/account/orders', key: 'order-history', icon: orderHistoryIcon },
  { label: 'Track Order', to: '/track-order', icon: trackOrderIcon },
  { label: 'Shopping Cart', to: '/cart', icon: shoppingCartIcon },
  { label: 'Wishlist', to: '/wishlist', icon: wishlistIcon },
  { label: 'Compare', to: '/compare', icon: compareIcon },
  { label: 'Cards & Address', icon: cardsAddressIcon },
  { label: 'Browsing History', to: '/account/browsing-history', key: 'browsing-history', icon: browsingHistoryIcon },
  { label: 'Setting', to: '/account/settings', key: 'settings', icon: settingsIcon },
  { label: 'Log-out', icon: logoutIcon },
];

export function AccountNavigation({ active }: Props) {
  return (
    <nav aria-label="Account navigation" className="w-[264px] overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white py-4">
      {links.map((item) => {
        const current = item.key === active;
        const className = 'flex h-10 items-center gap-3 px-6 text-sm ' + (current ? 'bg-[#fa8232] font-semibold text-white' : 'text-[#5f6c72]');
        const content = <><img src={item.icon} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" /><span>{item.label}</span></>;
        if (!item.to) return <span key={item.label} aria-disabled="true" className={className}>{content}</span>;
        return <Link key={item.label} to={item.to} aria-current={current ? 'page' : undefined} className={className}>{content}</Link>;
      })}
    </nav>
  );
}
