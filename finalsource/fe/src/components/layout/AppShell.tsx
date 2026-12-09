import { type FormEvent, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import iconLogo from '../../assets/clicon/0ebdb.svg';
import iconLogoWhite from '../../assets/clicon/9a958.svg';
import socialTwitter from '../../assets/clicon/6e59f.svg';
import socialFacebook from '../../assets/clicon/549c2.svg';
import socialPinterest from '../../assets/clicon/6703a.svg';
import socialReddit from '../../assets/clicon/58ef9.svg';
import socialYoutube from '../../assets/clicon/a156c.svg';
import socialInstagram from '../../assets/clicon/17bbd.svg';
import searchIcon from '../../assets/clicon/d10dc.svg';
import cartIcon from '../../assets/clicon/a5f45.svg';
import heartIcon from '../../assets/clicon/bbc7f.svg';
import userIcon from '../../assets/clicon/a08bf.svg';
import mapIcon from '../../assets/clicon/7eb02.svg';
import compareIcon from '../../assets/clicon/662fe.svg';
import helpIcon from '../../assets/clicon/cf7f0.svg';
import supportIcon from '../../assets/clicon/aacb6.svg';
import phoneIcon from '../../assets/clicon/817a9.svg';
import playIcon from '../../assets/clicon/fab8c.svg';
import appleIcon from '../../assets/clicon/8443f.svg';
import { CartProvider } from '../../context/CartProvider';
import { useCart } from '../../context/useCart';
import { OrderTrackingProvider } from '../../context/OrderTrackingContext';
import { WishlistProvider } from '../../context/WishlistProvider';
import { useWishlist } from '../../context/useWishlist';

function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link aria-label="Clicon home" className={`brand${footer ? ' brand-footer' : ''}`} to="/">
      <img alt="" src={footer ? iconLogo : iconLogoWhite} />
      <span>CLICON</span>
    </Link>
  );
}

function Header({ hidePlaceholderContacts }: { hidePlaceholderContacts: boolean }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const [headerQuery, setHeaderQuery] = useState('');

  function submitHeaderSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phrase = headerQuery.trim();
    const params = new URLSearchParams();
    if (phrase) params.set('q', phrase);
    const search = params.toString();
    navigate(`/shop${search ? `?${search}` : ''}`);
  }

  return (
    <>
      <div className="top-strip">
        <div className="site-width top-strip-inner">
          <span>Welcome to Clicon online eCommerce store.</span>
          <div className="social-row">
            <span>Follow us:</span>
            {[socialTwitter, socialFacebook, socialPinterest, socialReddit, socialYoutube, socialInstagram].map((icon, index) => (
              <img alt="" key={index} src={icon} />
            ))}
            <span className="top-divider" />
            <span>Eng⌄</span>
            <span>USD⌄</span>
          </div>
        </div>
      </div>
      <div className="main-header">
        <div className="site-width main-header-inner">
          <Brand />
          <form className="search-box" onSubmit={submitHeaderSearch}>
            <span className="sr-only">Search</span>
            <input value={headerQuery} onChange={(event) => setHeaderQuery(event.target.value)} placeholder="Search for anything..." aria-label="Search all products" />
            <button type="submit" aria-label="Search"><img alt="" src={searchIcon} /></button>
          </form>
          <div className="header-actions" aria-label="Marketplace shortcuts">
            <Link className="header-cart-link" aria-label={'Shopping cart, ' + String(cart?.itemCount ?? 0) + ' items'} to="/cart"><img alt="" src={cartIcon} /><b>{cart?.itemCount ?? 0}</b></Link>
            <Link className="header-wishlist-link" aria-label={'Wishlist, ' + String(wishlist?.itemCount ?? 0) + ' saved configurations'} to="/wishlist"><img alt="" src={heartIcon} /></Link>
            <img alt="" src={userIcon} />
          </div>
        </div>
      </div>
      <nav className="bottom-nav site-width" aria-label="Marketplace navigation">
        <div className="nav-links">
          <button className="category-button" type="button">All Category <span>⌄</span></button>
          <Link className="nav-track-order" to="/track-order"><img alt="" src={mapIcon} />Track Order</Link>
          <Link className="nav-compare" to="/compare"><img alt="" src={compareIcon} />Compare</Link>
          <Link to="/help"><img alt="" src={supportIcon} />Customer Support</Link>
          <Link className={location.pathname === '/faqs' ? 'nav-compare' : undefined} to="/faqs"><img alt="" src={helpIcon} />Need Help</Link>
        </div>
        {!hidePlaceholderContacts && <div className="phone-link"><img alt="" src={phoneIcon} />+1-202-555-0104</div>}
      </nav>
    </>
  );
}

function Footer({ hidePlaceholderContacts }: { hidePlaceholderContacts: boolean }) {
  return (
    <footer className="site-footer">
      <div className="site-width footer-grid">
        <section className="footer-contact">
          <Brand footer />
          {!hidePlaceholderContacts && <>
            <div><small>Customer Supports:</small><strong>(629) 555-0129</strong></div>
            <p>4517 Washington Ave.<br />Manchester, Kentucky 39495</p>
            <strong>info@kinbo.com</strong>
          </>}
        </section>
        <section><h2>Top Category</h2><p>Computer &amp; Laptop</p><p>SmartPhone</p><p>Headphone</p><p className="footer-selected">Accessories</p><p>Camera &amp; Photo</p><p>TV &amp; Homes</p><p className="footer-yellow">Browse All Product →</p></section>
        <section><h2>Quick Links</h2><p>Shop Product</p><p>Shopping Cart</p><p><Link to="/wishlist">Wishlist</Link></p><p><Link to="/compare">Compare</Link></p><p><Link to="/track-order">Track Order</Link></p><p><Link to="/blog">Blog</Link></p><p>Customer Help</p><p>About Us</p></section>
        <section><h2>Download App</h2><div className="store-badge"><img alt="" src={playIcon} /><span><small>Get it now</small><b>Google Play</b></span></div><div className="store-badge"><img alt="" src={appleIcon} /><span><small>Get it now</small><b>App Store</b></span></div></section>
        <section><h2>Popular Tag</h2><div className="tag-cloud">{['Game', 'iPhone', 'TV', 'Asus Laptops', 'Macbook', 'SSD', 'Graphics Card', 'Power Bank', 'Smart TV', 'Speaker', 'Tablet', 'Microwave', 'Samsung'].map((tag) => <span key={tag}>{tag}</span>)}</div></section>
      </div>
      <div className="copyright">Kinbo-eCommerce Template © 2021. Design by Templatecookie</div>
    </footer>
  );
}

export function AppShell() {
  const location = useLocation();
  const hidePlaceholderContacts = location.pathname === '/help' || location.pathname === '/faqs';

  return (
    <CartProvider>
      <WishlistProvider>
        <div className="app-shell">
          <Header hidePlaceholderContacts={hidePlaceholderContacts} />
          <OrderTrackingProvider><Outlet /></OrderTrackingProvider>
          <Footer hidePlaceholderContacts={hidePlaceholderContacts} />
        </div>
      </WishlistProvider>
    </CartProvider>
  );
}
