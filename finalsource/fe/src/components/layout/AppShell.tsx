import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState, type FormEvent } from 'react';
import { getCart } from '../../api/cart';
import appleStore from '../../assets/figma/f78a0.svg';
import cartIcon from '../../assets/figma/a5f45.svg';
import caretDown from '../../assets/figma/a45cd.svg';
import caretSmall from '../../assets/figma/80581.svg';
import caretRight from '../../assets/figma/85d37.svg';
import compareIcon from '../../assets/figma/662fe.svg';
import divider from '../../assets/figma/eb923.svg';
import facebookIcon from '../../assets/figma/549c2.svg';
import googlePlay from '../../assets/figma/8443f.svg';
import heartIcon from '../../assets/figma/bbc7f.svg';
import helpIcon from '../../assets/figma/cf7f0.svg';
import headphonesIcon from '../../assets/figma/aacb6.svg';
import homeIcon from '../../assets/figma/18a24.svg';
import instagramIcon from '../../assets/figma/17bbd.svg';
import logoDark from '../../assets/figma/0ebdb.svg';
import logoWhite from '../../assets/figma/9a958.svg';
import mapPinIcon from '../../assets/figma/7eb02.svg';
import phoneIcon from '../../assets/figma/817a9.svg';
import pinterestIcon from '../../assets/figma/6703a.svg';
import userIcon from '../../assets/figma/a08bf.svg';
import twitterIcon from '../../assets/figma/6e59f.svg';
import youtubeIcon from '../../assets/figma/a156c.svg';

const socialIcons=[twitterIcon,facebookIcon,pinterestIcon,youtubeIcon,instagramIcon];
const topCategories=['Computer & Laptop','SmartPhone','Headphone','Accessories','Camera & Photo','TV & Homes'];
const quickLinks=['Shop Product','Shoping Cart','Wishlist','Compare','Track Order','Customer Help','Blog','About Us'];
const popularTags=['Game','iPhone','TV','Asus Laptops','Macbook','SSD','Graphics Card','Power Bank','Smart TV','Speaker','Tablet','Microwave','Samsung'];

function StoreLogo({footer=false}:{footer?:boolean}){
  return <Link to="/" className="inline-flex shrink-0 items-center gap-2" aria-label="Clicon home">
    <img src={footer?logoDark:logoWhite} alt="" className="h-12 w-12"/>
    <span className={'text-[32px] font-bold leading-10 tracking-[-0.64px] '+(footer?'text-white':'text-white')}>CLICON</span>
  </Link>;
}

function TopBar(){
  return <div className="min-h-[52px] border-b border-white/15 bg-[#1b6392] text-white" data-node-id="I429:7941;305:2007">
    <div className="mx-auto flex min-h-[52px] max-w-[1320px] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 sm:justify-between sm:px-5 sm:py-0 xl:px-0">
      <p className="text-center text-xs leading-4 sm:text-sm sm:leading-5">Welcome to Clicon online eCommerce store.</p>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:flex-nowrap sm:gap-6">
        <div className="flex items-center gap-3">
          <span className="text-sm">Follow us:</span>
          <div className="flex items-center gap-3" aria-hidden="true">{socialIcons.map((icon,index)=><img key={index} src={icon} alt="" className="h-4 w-4"/>)}</div>
        </div>
        <img src={divider} alt="" aria-hidden="true" className="h-7 w-px"/>
        <span className="flex items-center gap-1 text-sm">Eng <img src={caretSmall} alt="" className="h-3 w-3"/></span>
        <span className="flex items-center gap-1 text-sm">USD <img src={caretSmall} alt="" className="h-3 w-3"/></span>
      </div>
    </div>
  </div>;
}


function HeaderSearch(){
  const [phrase,setPhrase]=useState('');
  const navigate=useNavigate();
  const submit=(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    const query=new URLSearchParams();
    const trimmed=phrase.trim();
    if(trimmed)query.set('q',trimmed);
    const search=query.toString();
    navigate({pathname:'/shop',search:search?`?${search}`:''});
  };
  return <form onSubmit={submit} className="flex h-12 min-w-0 max-w-[646px] flex-1 items-center gap-2 rounded-[2px] bg-white px-3 text-[#77878f] shadow-[0_8px_16px_rgba(0,0,0,0.08)] sm:px-5">
    <label className="sr-only" htmlFor="header-shop-search">Search for anything</label>
    <input id="header-shop-search" maxLength={100} value={phrase} onChange={(event)=>setPhrase(event.target.value)} placeholder="Search for anything..." className="w-full bg-transparent text-sm leading-5 outline-none placeholder:text-[#77878f]"/>
    <button type="submit" aria-label="Search products" className="text-xl text-[#191c1f]">⌕</button>
  </form>;
}

function MiddleBar(){
  const [cartCount,setCartCount]=useState<number|null>(null);
  useEffect(()=>{
    let active=true;
    const refresh=()=>{void getCart().then((cart)=>{if(active)setCartCount(cart.itemCount);}).catch(()=>{});};
    refresh();
    window.addEventListener('cart:updated',refresh);
    return ()=>{active=false;window.removeEventListener('cart:updated',refresh);};
  },[]);
  return <div className="bg-[#1b6392] text-white" data-node-id="I429:7941;305:2036">
    <div className="mx-auto flex min-h-[88px] max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 py-3 sm:h-[88px] sm:flex-nowrap sm:gap-6 sm:px-5 sm:py-0 xl:px-0">
      <StoreLogo/>
      <HeaderSearch/>
      <div className="flex shrink-0 items-center gap-1 sm:gap-6" aria-label="Store tools">
        <Link to="/cart" aria-label={`Shopping cart, ${cartCount ?? 0} items`} className="relative"><img src={cartIcon} alt="" className="h-6 w-6 sm:h-8 sm:w-8"/><span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-xs font-semibold text-[#1b6392]">{cartCount ?? 0}</span></Link>
        <Link to="/wishlist" aria-label="Wishlist" className="grid place-items-center"><img src={heartIcon} alt="" className="h-6 w-6 sm:h-8 sm:w-8"/></Link>
        <Link to="/sign-in" aria-label="Sign in"><img src={userIcon} alt="" className="h-6 w-6 sm:h-8 sm:w-8"/></Link>
      </div>
    </div>
  </div>;
}

function BottomBar(){
  const {pathname}=useLocation();
  const helpPage=pathname==='/help';
  const faqPage=pathname==='/faqs';
  const items=[
    {label:'Track Order',icon:mapPinIcon},
    {label:'Compare',icon:compareIcon},
    {label:'Customer Support',icon:headphonesIcon},
    {label:'Need Help',icon:helpIcon},
  ];
  return <nav className="border-b border-[#e4e7e9] bg-white" data-node-id="I429:7941;305:2045">
    <div className="mx-auto flex min-h-[80px] max-w-[1320px] flex-wrap items-center justify-between gap-3 px-5 py-3 xl:px-0">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" className="flex h-12 items-center gap-2 rounded-[2px] bg-[#f2f4f5] px-6 text-sm text-[#191c1f]">All Category <img src={caretDown} alt="" className="h-4 w-4"/></button>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {items.map(item=>item.label==='Track Order'?<Link key={item.label} to="/track-order" className="flex items-center gap-1.5 whitespace-nowrap text-sm text-[#5f6c72]"><img src={item.icon} alt="" className="h-6 w-6"/>{item.label}</Link>:item.label==='Compare'?<Link key={item.label} to="/compare" aria-current={pathname==='/compare'?'page':undefined} className={'flex items-center gap-1.5 whitespace-nowrap text-sm '+(pathname==='/compare'?'text-[#fa8232]':'text-[#5f6c72]')}><img src={item.icon} alt="" className="h-6 w-6"/>{item.label}</Link>:<Link key={item.label} to={item.label==='Customer Support'?'/help':'/faqs'} aria-current={item.label==='Customer Support'&&helpPage||item.label==='Need Help'&&faqPage?'page':undefined} className={'flex items-center gap-1.5 whitespace-nowrap text-sm '+(item.label==='Customer Support'&&helpPage||item.label==='Need Help'&&faqPage?'text-[#fa8232]':'text-[#5f6c72]')}><img src={item.icon} alt="" className="h-6 w-6"/>{item.label}</Link>)}
        </div>
      </div>
      {!(helpPage||faqPage)&&<div className="flex items-center gap-2 whitespace-nowrap text-lg leading-6 text-[#191c1f]"><img src={phoneIcon} alt="" className="h-7 w-7"/>+1-202-555-0104</div>}
    </div>
  </nav>;
}

function Breadcrumb(){
  const {pathname}=useLocation();
  const helpPage=pathname==='/help';
  const faqPage=pathname==='/faqs';
  const productPage=pathname.startsWith('/products/');
  const cartPage=pathname==='/cart';
  const wishlistPage=pathname==='/wishlist';
  const comparisonPage=pathname==='/compare';
  const checkoutPage=pathname==='/checkout'||pathname.startsWith('/checkout/success/');
  const trackingPage=pathname==='/track-order'||pathname==='/track-order/details';
  const trackingDetails=pathname==='/track-order/details';
  const profilePage=pathname==='/account/settings';
  const historyPage=pathname==='/account/browsing-history';
  const orderHistoryPage=pathname==='/account/orders';
  const orderDetailsPage=pathname.startsWith('/account/orders/')||pathname.startsWith('/orders/');
  const guestOrderDetails=pathname.startsWith('/orders/');
  const blogPage=pathname==='/blog'||pathname.startsWith('/blog/');
  const title=blogPage?(pathname==='/blog'?'Blog':'Blog Detail'):helpPage?'Customer Support':faqPage?'FAQs':trackingPage?(trackingDetails?'Details':'Track Order'):checkoutPage?'Checkout':cartPage?'Shopping Card':comparisonPage?'Compare':wishlistPage?'Wishlist':productPage?'Product Details':pathname==='/shop'?'Shop Grid':pathname==='/sign-up'?'Sign Up':pathname==='/verify-email'?'Verify Your Email Address':profilePage?'Settings':historyPage?'Browsing History':orderDetailsPage?'Order Details':orderHistoryPage?'Order History':pathname.startsWith('/account')?'My Account':pathname==='/forgot-password'?'Forget Password':pathname==='/reset-password'?'Reset Password':'Sign In';
  const recovery=pathname==='/forgot-password'||pathname==='/reset-password';
  const parentBreadcrumb=blogPage?<><Link to="/blog" className={pathname==='/blog'?'text-[#5f6c72]':'text-[#5f6c72]'}>Pages</Link><img src={caretRight} alt="" className="h-3 w-3"/>{pathname.startsWith('/blog/')&&<><Link to="/blog" className="text-[#5f6c72]">Blog</Link><img src={caretRight} alt="" className="h-3 w-3"/></>}</>:helpPage?<><span className="text-[#5f6c72]">Customer Support</span><img src={caretRight} alt="" className="h-3 w-3"/></>:faqPage?<><span className="text-[#5f6c72]">Pages</span><img src={caretRight} alt="" className="h-3 w-3"/></>:trackingPage?<><span className="text-[#5f6c72]">Pages</span><img src={caretRight} alt="" className="h-3 w-3"/><Link to="/track-order" className={trackingDetails?'text-[#5f6c72]':'text-[#2da5f3]'}>Track Order</Link>{trackingDetails&&<><img src={caretRight} alt="" className="h-3 w-3"/><span className="text-[#2da5f3]">Details</span></>}</>:checkoutPage?<><Link to="/cart" className="text-[#5f6c72]">Shopping Card</Link><img src={caretRight} alt="" className="h-3 w-3"/></>:productPage?<><Link to="/shop" className="text-[#5f6c72]">Shop</Link><img src={caretRight} alt="" className="h-3 w-3"/></>:pathname==='/shop'?<><span className="text-[#5f6c72]">Shop</span><img src={caretRight} alt="" className="h-3 w-3"/></>:cartPage?<><Link to="/shop" className="text-[#5f6c72]">Shop</Link><img src={caretRight} alt="" className="h-3 w-3"/></>:wishlistPage||comparisonPage?null:guestOrderDetails?<><Link to="/shop" className="text-[#5f6c72]">Shop</Link><img src={caretRight} alt="" className="h-3 w-3"/></>:profilePage||historyPage||orderHistoryPage||orderDetailsPage?<><span className="text-[#5f6c72]">User Account</span><img src={caretRight} alt="" className="h-3 w-3"/>{(orderHistoryPage||orderDetailsPage)&&<><Link to="/account/dashboard" className="text-[#5f6c72]">Dashboard</Link><img src={caretRight} alt="" className="h-3 w-3"/></>}{orderDetailsPage&&<><Link to="/account/orders" className="text-[#5f6c72]">Order History</Link><img src={caretRight} alt="" className="h-3 w-3"/></>}</>:<><span className="text-[#5f6c72]">User Account</span><img src={caretRight} alt="" className="h-3 w-3"/> </>;
  return <div className="h-[72px] bg-[#f2f4f5]" data-node-id="429:7942">
    <div className="mx-auto flex h-full max-w-[1320px] items-center gap-2 px-5 text-sm leading-5 xl:px-0">
      <img src={homeIcon} alt="" className="h-5 w-5"/>
      <Link to="/" className="text-[#5f6c72]">Home</Link>
      <img src={caretRight} alt="" className="h-3 w-3"/>
      {parentBreadcrumb}
      {recovery&&<><Link to="/sign-in" className="text-[#5f6c72]">Sign In</Link><img src={caretRight} alt="" className="h-3 w-3"/></>}
      {pathname==='/reset-password'&&<><Link to="/forgot-password" className="text-[#5f6c72]">Forget Password</Link><img src={caretRight} alt="" className="h-3 w-3"/></>}
      {!trackingPage&&!trackingDetails&&!helpPage&&<span className="text-[#2da5f3]">{title}</span>}
    </div>
  </div>;
}

function Footer(){
  const {pathname}=useLocation();
  const hidePlaceholderContact=pathname==='/help'||pathname==='/faqs';
  return <footer className="bg-[#191c1f] text-white" data-node-id="389:2613">
    <div className="mx-auto grid min-h-[404px] max-w-[1320px] grid-cols-1 gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[312px_200px_200px_200px_1fr] lg:content-start lg:gap-6 lg:py-[72px] xl:px-0">
      <section>
        <StoreLogo footer/>
        {!hidePlaceholderContact&&<div className="mt-6 space-y-2 text-sm leading-6 text-[#adb7bc]">
          <p className="text-[#77878f]">Customer Supports:</p>
          <p className="text-lg leading-6 text-white">(629) 555-0129</p>
          <p>4517 Washington Ave.<br/>Manchester, Kentucky 39495</p>
          <p className="text-white">info@kinbo.com</p>
        </div>}
      </section>
      <section>
        <h2 className="mb-2 text-base font-medium uppercase leading-6">Top Category</h2>
        <ul className="space-y-1 text-sm leading-6 text-[#929fa5]">{topCategories.map(item=><li key={item} className={item==='Accessories'?'text-white':'text-[#929fa5]'}>{item}</li>)}</ul>
        <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[#ebc80c]">Browse All Product <span aria-hidden="true">→</span></p>
      </section>
      <section>
        <h2 className="mb-2 text-base font-medium uppercase leading-6">Quick Links</h2>
        <ul className="space-y-1 text-sm leading-6 text-[#929fa5]">{quickLinks.map(item=><li key={item}>{item==='Track Order'?<Link to="/track-order" className="hover:text-white">{item}</Link>:item==='Wishlist'?<Link to="/wishlist" className="hover:text-white">{item}</Link>:item==='Compare'?<Link to="/compare" className="hover:text-white">{item}</Link>:item==='Customer Help'?<Link to="/help" className="hover:text-white">{item}</Link>:item==='Blog'?<Link to="/blog" className="hover:text-white">{item}</Link>:item}</li>)}</ul>
      </section>
      <section>
        <h2 className="mb-4 text-base font-medium uppercase leading-6">Download App</h2>
        <div className="space-y-3">
          <div className="flex h-[69px] items-center gap-4 rounded-[3px] bg-[#303639] px-5"><img src={googlePlay} alt="" className="h-8 w-8"/><p className="text-[11px] leading-[13px]">Get it now<br/><strong className="text-sm leading-5">Google Play</strong></p></div>
          <div className="flex h-[69px] items-center gap-4 rounded-[3px] bg-[#303639] px-5"><img src={appleStore} alt="" className="h-8 w-8"/><p className="text-[11px] leading-[13px]">Get it now<br/><strong className="text-sm leading-5">App Store</strong></p></div>
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-base font-medium uppercase leading-6">Popular Tag</h2>
        <div className="flex flex-wrap gap-2">{popularTags.map(tag=><span key={tag} className="rounded-[2px] border border-[#303639] px-3 py-1.5 text-sm leading-5 text-white">{tag}</span>)}</div>
      </section>
    </div>
    <div className="border-t border-[#303639] px-5 py-6 text-center text-sm leading-5 text-[#adb7bc]">Kinbo - eCommerce Template © 2021. Design by Templatecookie</div>
  </footer>;
}

export function AppShell(){
  return <div className="flex min-h-screen flex-col bg-white text-[#191c1f]">
    <TopBar/>
    <MiddleBar/>
    <BottomBar/>
    <Breadcrumb/>
    <main className="flex-1"><Outlet/></main>
    <Footer/>
  </div>;
}
