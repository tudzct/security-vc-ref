import { Outlet } from 'react-router-dom';

export function AppShell() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="bg-[#1b6392] text-white">
        <div className="mx-auto max-w-7xl px-4 py-3 text-xs flex justify-between"><span>Welcome to Clicon online eCommerce store.</span><span>Follow us:　 Eng　 USD</span></div>
        <div className="mx-auto max-w-7xl px-4 py-5 flex items-center gap-16"><span className="text-3xl font-bold">◉ CLICON</span><input aria-label="Search" placeholder="Search for anything..." className="w-1/2 p-3 text-gray-700" readOnly /><span>♡　♙</span></div>
      </header>
      <nav className="mx-auto max-w-7xl px-4 py-5 text-sm text-gray-600">All Category　　Track Order　　Compare　　Customer Support　　Need Help <span className="float-right">+1-202-555-0104</span></nav>
      <div className="bg-gray-100 py-4"><div className="mx-auto max-w-7xl px-4 text-sm text-gray-500">⌂　Home　›　User Account</div></div>
      <main className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 min-h-[440px]">
        <Outlet />
      </main>
      <footer className="bg-[#171b1e] text-white py-16"><div className="mx-auto max-w-7xl px-4 grid gap-8 grid-cols-2 md:grid-cols-5"><div><b className="text-2xl">◉ CLICON</b><p className="mt-5 text-sm text-gray-400">Customer Supports:<br /><span className="text-white">(629) 555-0129</span><br />4517 Washington Ave.<br />Manchester, Kentucky 39495<br />info@kinbo.com</p></div>{[['TOP CATEGORY','Computer & Laptop','SmartPhone','Headphone','Accessories','Camera & Photo','TV & Homes'],['QUICK LINKS','Shop Product','Shopping Cart','Wishlist','Compare','Track Order','Customer Help'],['DOWNLOAD APP','Google Play','App Store'],['POPULAR TAG','Game　 iPhone　 TV','Asus Laptops','Macbook　 SSD','Graphics Card','Power Bank　 Smart TV']].map(([title,...items]) => <div key={title}><h2 className="font-semibold text-sm mb-5">{title}</h2>{items.map((item) => <p key={item} className="text-xs text-gray-400 mb-3">{item}</p>)}</div>)}</div><p className="text-center text-xs text-gray-500 mt-16">Kinbo - eCommerce Template © 2021. Design by Templatecookie</p></footer>
    </div>
  );
}
