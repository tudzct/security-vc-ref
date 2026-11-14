import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logoWhite from '../../assets/clicon/9a958.svg';
import searchIcon from '../../assets/clicon/d10dc.svg';
import twitterIcon from '../../assets/clicon/6e59f.svg';
import facebookIcon from '../../assets/clicon/549c2.svg';
import pinterestIcon from '../../assets/clicon/6703a.svg';
import redditIcon from '../../assets/clicon/58ef9.svg';
import youtubeIcon from '../../assets/clicon/a156c.svg';
import instagramIcon from '../../assets/clicon/17bbd.svg';
import cartIcon from '../../assets/clicon/a5f45.svg';
import heartIcon from '../../assets/clicon/bbc7f.svg';
import userIcon from '../../assets/clicon/a08bf.svg';
import mapIcon from '../../assets/clicon/7eb02.svg';
import mapIconActive from '../../assets/clicon/6165c.svg';
import compareIcon from '../../assets/clicon/662fe.svg';
import supportIcon from '../../assets/clicon/aacb6.svg';
import infoIcon from '../../assets/clicon/cf7f0.svg';
import phoneIcon from '../../assets/clicon/817a9.svg';
import { useCart } from '../../context/CartContext';

const socialIcons = [twitterIcon, facebookIcon, pinterestIcon, redditIcon, youtubeIcon, instagramIcon] as const;

export function CliconHeader() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { cart } = useCart();
  const submit = () => { const phrase=search.trim(); navigate(phrase?`/shop?q=${encodeURIComponent(phrase)}`:'/shop'); };
  return <header className="font-public-sans"><div className="bg-[#1b6392] text-white"><div className="mx-auto flex max-w-[1320px] items-center justify-between border-b border-white/15 px-4 py-[11.5px] text-sm xl:px-0"><p className="whitespace-nowrap">Welcome to Clicon online eCommerce store.</p><div className="hidden items-center gap-6 lg:flex"><div className="flex items-center gap-3"><span>Follow us:</span>{socialIcons.map((icon,index)=><img alt="" className="h-4 w-4" key={index} src={icon}/>)}</div><span className="h-7 w-px bg-white/20"/><span>Eng⌄</span><span>USD⌄</span></div></div><div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-6 px-4 py-5 lg:flex-nowrap xl:px-0"><Link to="/" className="flex items-center gap-2 text-[32px] font-bold tracking-[-.64px]"><img alt="" className="h-12 w-12" src={logoWhite}/>CLICON</Link><form className="relative order-3 w-full lg:order-none lg:max-w-[646px]" onSubmit={(event)=>{event.preventDefault();submit();}}><input aria-label="Search products" className="h-12 w-full rounded-sm px-5 pr-12 text-[#191c1f] shadow-[0_8px_16px_rgba(0,0,0,.08)] outline-none" placeholder="Search for anything..." value={search} onChange={(event)=>setSearch(event.target.value)}/><button type="submit" aria-label="Search all products" className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center"><img alt="" className="h-5 w-5" src={searchIcon}/></button></form><nav aria-label="Account shortcuts" className="flex items-center gap-6"><Link to="/cart" aria-label={`Shopping cart with ${cart?.itemCount ?? 0} items`}><ShellIcon source={cartIcon} count={cart?.itemCount ?? 0}/></Link><Link to="/wishlist" aria-label="Wishlist"><ShellIcon source={heartIcon}/></Link><ShellIcon source={userIcon}/></nav></div></div><div className="border-b border-[#e4e7e9] bg-white"><div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-[15.5px] text-sm text-[#5f6c72] xl:px-0"><nav className="flex min-w-0 items-center gap-6"><button className="shrink-0 rounded-sm bg-[#f2f4f5] px-6 py-3.5 font-medium text-[#191c1f]" type="button">All Category⌄</button><div className="hidden items-center gap-6 xl:flex"><NavItem icon={location.pathname.startsWith('/track-order') ? mapIconActive : mapIcon} text="Track Order" to="/track-order" active={location.pathname.startsWith('/track-order')}/><NavItem icon={compareIcon} text="Compare"/><NavItem icon={supportIcon} text="Customer Support"/><NavItem icon={infoIcon} text="Need Help"/></div></nav><span className="hidden items-center gap-2 text-lg text-[#191c1f] md:flex"><img alt="" className="h-7 w-7" src={phoneIcon}/>+1-202-555-0104</span></div></div></header>;
}

function ShellIcon({source,count}:{readonly source:string;readonly count?:number}) { return <span className="relative inline-flex"><img alt="" className="h-8 w-8" src={source}/>{source===cartIcon&&<span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#1b6392] bg-white px-1 text-xs font-semibold leading-none text-[#1b6392]">{count ?? 0}</span>}</span>; }
function NavItem({icon,text,to,active=false}:{readonly icon:string;readonly text:string;readonly to?:string;readonly active?:boolean}) {
  const location = useLocation();
  const destination = to ?? (text === 'Compare' ? '/compare' : undefined);
  const selected = active || (destination === '/compare' && location.pathname.startsWith('/compare'));
  const content = <><img alt="" className="h-6 w-6" src={icon}/>{text}</>;
  const className = `flex items-center gap-1.5 ${selected ? 'font-semibold text-[#fa8232]' : ''}`;
  return destination ? <Link className={className} to={destination}>{content}</Link> : <span className={className}>{content}</span>;
}
