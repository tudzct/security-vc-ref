import type { PropsWithChildren } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { TransactionIcon, type IconName } from './TransactionIcon';

const entries: { name: string; icon: IconName }[] = [
  { name: 'Overview', icon: 'overview' }, { name: 'Balances', icon: 'balance' },
  { name: 'Transactions', icon: 'transactions' }, { name: 'Bills', icon: 'bills' },
  { name: 'Expenses', icon: 'expenses' }, { name: 'Goals', icon: 'goals' }, { name: 'Settings', icon: 'settings' },
];
export function TransactionsLayout({ children, activePage = 'Transactions', className = '' }: PropsWithChildren<{ activePage?: 'Transactions' | 'Balances' | 'Expenses' | 'Bills' | 'Goals'; className?: string }>) {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  return <div className={`transactions-screen ${className}`}>
    <aside className="transactions-sidebar" aria-label="Main navigation">
      <div className="transactions-brand">FINE<span>bank</span>.IO</div>
      <nav className="transactions-nav">
        {entries.map(({ name, icon }) => name === 'Transactions' || name === 'Balances' || name === 'Expenses' || name === 'Overview' || name === 'Bills' || name === 'Goals'
          ? <Link key={name} to={name === 'Balances' ? '/accounts' : name === 'Expenses' ? '/spending' : name === 'Overview' ? '/' : name === 'Bills' ? '/bills' : name === 'Goals' ? '/goals' : '/transactions'} className={`transactions-nav-item${activePage === name ? ' active' : ''}`} aria-current={activePage === name ? 'page' : undefined}><TransactionIcon name={icon} />{name}</Link>
          : <div key={name} className="transactions-nav-item"><TransactionIcon name={icon} />{name}</div>)}
      </nav>
      <div className="transactions-sidebar-bottom">
        <button type="button" className="transactions-logout" onClick={() => { signOut(); navigate('/login'); }}><TransactionIcon name="logout" />Logout</button>
        <div className="transactions-profile"><span className="transactions-avatar" aria-hidden="true" /><div><strong>{session?.user.fullName ?? 'Application user'}</strong><span>View profile</span></div><span className="transactions-profile-more" aria-hidden="true">⋮</span></div>
      </div>
    </aside>
    <div className="transactions-workspace">
      <header className="transactions-header"><div className="transactions-date"><TransactionIcon name="chevrons" /><span>May 19, 2023</span></div><div className="transactions-header-tools"><span className="transactions-notification"><TransactionIcon name="bell" /><i /></span><div className="transactions-search"><span>Search here</span><TransactionIcon name="search" /></div></div></header>
      <main className="transactions-main">{children}</main>
    </div>
  </div>;
}
