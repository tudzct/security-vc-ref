import type { FormEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import logoWhite from '../../assets/clicon/9a958.svg';
import logoDark from '../../assets/clicon/0ebdb.svg';
import search from '../../assets/clicon/d10dc.svg';
import cartIcon from '../../assets/clicon/a5f45.svg';
import heart from '../../assets/clicon/bbc7f.svg';
import user from '../../assets/clicon/a08bf.svg';
import mapPin from '../../assets/clicon/7eb02.svg';
import compare from '../../assets/clicon/662fe.svg';
import headphones from '../../assets/clicon/aacb6.svg';
import info from '../../assets/clicon/cf7f0.svg';
import phone from '../../assets/clicon/817a9.svg';
import home from '../../assets/clicon/18a24.svg';
import caret from '../../assets/clicon/85d37.svg';
import twitter from '../../assets/clicon/6e59f.svg';
import facebook from '../../assets/clicon/549c2.svg';
import pinterest from '../../assets/clicon/6703a.svg';
import reddit from '../../assets/clicon/58ef9.svg';
import youtube from '../../assets/clicon/a156c.svg';
import instagram from '../../assets/clicon/17bbd.svg';
import googlePlay from '../../assets/clicon/fab8c.svg';
import appStore from '../../assets/clicon/8443f.svg';
import footerArrow from '../../assets/clicon/f5548.svg';
import { useCart } from '../../context/CartContext';

interface Props {
  readonly trail: readonly (string | { readonly label: string; readonly to: string })[];
  readonly children: ReactNode;
  readonly mainClassName?: string;
  readonly headerSearch?: {
    readonly value: string;
    readonly onChange: (value: string) => void;
    readonly onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  };
}

const socialIcons = [twitter, facebook, pinterest, reddit, youtube, instagram];
const tags = ['Game', 'iPhone', 'TV', 'Asus Laptops', 'Macbook', 'SSD', 'Graphics Card', 'Power Bank', 'Smart TV', 'Speaker', 'Tablet', 'Microwave', 'Samsung'];

function Icon({ src, alt = '' }: { readonly src: string; readonly alt?: string }) {
  return <span className="clicon-icon"><img src={src} alt={alt} /></span>;
}

export function CliconAuthLayout({ trail, children, mainClassName, headerSearch }: Props) {
  const { cart } = useCart();
  return (
    <div className="clicon-page">
      <header>
        <div className="clicon-topbar"><div className="clicon-shell clicon-topbar-inner"><span>Welcome to Clicon online eCommerce store.</span><div className="clicon-top-actions"><span>Follow us:</span>{socialIcons.map((icon) => <Icon key={icon} src={icon} />)}<span className="clicon-divider" /><span>Eng⌄</span><span>USD⌄</span></div></div></div>
        <div className="clicon-mainbar"><div className="clicon-shell clicon-mainbar-inner"><Link to="/" className="clicon-logo clicon-logo-white"><img src={logoWhite} alt="" /><strong>CLICON</strong></Link>{headerSearch ? <form className="clicon-search" onSubmit={headerSearch.onSubmit}><input value={headerSearch.value} onChange={(event) => headerSearch.onChange(event.target.value)} placeholder="Search for anything..." aria-label="Search the shop" maxLength={100} /><button type="submit" aria-label="Submit header search"><Icon src={search} /></button></form> : <div className="clicon-search"><span>Search for anything...</span><Icon src={search} /></div>}<div className="clicon-main-icons"><Link to="/cart" className="cart-link" aria-label={`Shopping cart with ${cart?.itemCount ?? 0} items`}><Icon src={cartIcon} />{(cart?.itemCount ?? 0) > 0 && <span className="cart-badge">{Math.min(cart?.itemCount ?? 0, 99)}</span>}</Link><Link to="/wishlist" aria-label="Wishlist"><Icon src={heart} /></Link><Icon src={user} /></div></div></div>
        <div className="clicon-nav"><div className="clicon-shell clicon-nav-inner"><nav><span className="category-button">All Category⌄</span><Link to="/track-order" className="nav-track-link"><Icon src={mapPin} />Track Order</Link><Link to="/compare"><Icon src={compare} />Compare</Link><Link to="/help"><Icon src={headphones} />Customer Support</Link><Link to="/faqs"><Icon src={info} />Need Help</Link></nav><Link to="/faqs#support" className="clicon-phone"><Icon src={phone} />Support request</Link></div></div>
      </header>
      <div className="clicon-breadcrumb"><div className="clicon-shell breadcrumb-inner"><Icon src={home} />{trail.map((item, index) => { const label = typeof item === 'string' ? item : item.label; return <span key={`${label}-${index}`} className={index === trail.length - 1 ? 'breadcrumb-active' : ''}>{index > 0 && <Icon src={caret} />}{typeof item === 'string' ? item : <Link to={item.to}>{label}</Link>}</span>; })}</div></div>
      <main className={`clicon-auth-main${mainClassName ? ` ${mainClassName}` : ''}`}>{children}</main>
      <footer className="clicon-footer"><div className="clicon-shell footer-grid"><section><div className="clicon-logo"><img src={logoDark} alt="" /><strong>CLICON</strong></div><small>Customer support</small><p>Use the public FAQ answers or the support-request form location. No phone service or published support hours are configured.</p><Link to="/faqs#support"><b>Open support options</b></Link></section><section><h2>TOP CATEGORY</h2>{['Computer & Laptop','SmartPhone','Headphone','Accessories','Camera & Photo','TV & Homes'].map((item) => <span key={item} className={item === 'Accessories' ? 'footer-selected' : ''}>{item}</span>)}<b className="footer-more">Browse All Product <Icon src={footerArrow} /></b></section><section><h2>QUICK LINKS</h2>{['Shop Product','Shopping Cart','Wishlist','Compare','Track Order','Customer Help','Blog','About Us'].map((item) => item === 'Track Order' ? <Link key={item} to="/track-order">{item}</Link> : item === 'Wishlist' ? <Link key={item} to="/wishlist">{item}</Link> : item === 'Compare' ? <Link key={item} to="/compare">{item}</Link> : item === 'Shopping Cart' ? <Link key={item} to="/cart">{item}</Link> : item === 'Customer Help' ? <Link key={item} to="/help">{item}</Link> : item === 'Blog' ? <Link key={item} to="/blog">{item}</Link> : <span key={item}>{item}</span>)}</section><section><h2>DOWNLOAD APP</h2><div className="store-button"><Icon src={googlePlay} /><span><small>Get it now</small><b>Google Play</b></span></div><div className="store-button"><Icon src={appStore} /><span><small>Get it now</small><b>App Store</b></span></div></section><section><h2>POPULAR TAG</h2><div className="tag-list">{tags.map((tag) => <span key={tag} className={tag === 'Graphics Card' ? 'tag-selected' : ''}>{tag}</span>)}</div></section></div><div className="copyright">Kinbo - eCommerce Template © 2021. Design by Templatecookie</div></footer>
    </div>
  );
}
