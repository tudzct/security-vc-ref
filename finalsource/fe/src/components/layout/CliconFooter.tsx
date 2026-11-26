import logo from '../../assets/clicon/0ebdb.svg';
import { Link } from 'react-router-dom';

const topCategories = ['Computer & Laptop','SmartPhone','Headphone','Accessories','Camera & Photo','TV & Homes'];
const quickLinks = [
  { label: 'Shop Product', to: '/shop' }, { label: 'Shopping Cart', to: '/cart' },
  { label: 'Wishlist', to: '/wishlist' }, { label: 'Compare', to: '/compare' },
  { label: 'Track Order', to: '/track-order' }, { label: 'Customer Help', to: '/help' },
  { label: 'FAQs', to: '/faqs' },
  { label: 'Blog', to: '/blog' },
];

export function CliconFooter() {
  return <footer className="bg-[#191c1f] font-public-sans text-[#929fa5]"><div className="mx-auto grid min-h-[404px] max-w-[1320px] content-start gap-10 px-4 py-[72px] sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 2xl:h-[404px] 2xl:min-h-0 2xl:grid-cols-[312px_200px_200px_200px_312px] 2xl:px-0"><div><div className="mb-6 flex items-center gap-2 text-[32px] font-bold tracking-[-.64px] text-white"><img alt="" className="h-12 w-12" src={logo}/>CLICON</div><p className="leading-6">Need assistance with an available store feature?</p><Link className="mt-4 inline-block font-semibold text-white hover:text-[#fa8232]" to="/help">Visit the Help Center →</Link></div><div><h2 className="mb-5 font-semibold text-white">TOP CATEGORY</h2><ul className="space-y-3">{topCategories.map((item)=><li key={item}>{item}</li>)}</ul><Link className="mt-4 inline-block text-sm font-medium text-[#ebc80c]" to="/shop">Browse All Products →</Link></div><div><h2 className="mb-5 font-semibold text-white">QUICK LINKS</h2><ul className="space-y-3">{quickLinks.map((item)=><li key={item.to}><Link to={item.to}>{item.label}</Link></li>)}</ul></div><div><h2 className="mb-5 font-semibold text-white">DOWNLOAD APP</h2><div className="space-y-3"><div aria-disabled className="rounded bg-[#303639] px-5 py-4 text-white opacity-60"><span className="text-xs">Mobile app</span><br/><strong>Not available</strong></div></div></div><div><h2 className="mb-5 font-semibold text-white">POPULAR TAG</h2><div className="flex flex-wrap gap-2">{['Game','iPhone','TV','Asus Laptops','Macbook','SSD','Graphics Card','Power Bank','Smart TV','Speaker','Tablet','Microwave','Samsung'].map((tag)=><span key={tag} className="rounded-sm border border-[#303639] px-3 py-1.5 text-sm text-white">{tag}</span>)}</div></div></div><div className="flex h-[68px] items-center justify-center border-t border-[#303639] text-center text-sm">Clicon eCommerce research application</div></footer>;
}
