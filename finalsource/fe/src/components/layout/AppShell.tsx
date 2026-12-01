import { Link, Outlet } from 'react-router-dom';

const categories=['All Category','Computer & Laptop','Computer & Laptop','Computer & Laptop','Computer & Laptop'];
export function AppShell(){
  return <div className="min-h-screen bg-white text-[#191c1f]">
    <div className="bg-[#1b6392] text-white"><div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-2 text-xs"><span>Welcome to Clicon online eCommerce store.</span><span className="hidden sm:inline">Follow us&nbsp;&nbsp; 𝕏&nbsp; f&nbsp; ◎&nbsp; ♡&nbsp; | &nbsp;EN&nbsp;⌄</span></div></div>
    <header className="bg-[#1b6392] text-white"><div className="mx-auto flex max-w-[1320px] items-center gap-5 px-5 py-5"><Link to="/sign-up" className="flex shrink-0 items-center gap-2 text-3xl font-bold tracking-tight" aria-label="Clicon home"><span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#1b6392]">◈</span>clicon</Link><label className="mx-auto hidden w-full max-w-[640px] items-center rounded-[3px] bg-white px-4 py-3 text-sm text-[#77808b] md:flex"><span className="sr-only">Search for anything</span><input className="w-full border-0 bg-transparent outline-none" placeholder="Search for anything..."/><span aria-hidden="true">⌕</span></label><div className="flex shrink-0 items-center gap-5 text-2xl" aria-label="Store tools"><span aria-hidden="true">♙</span><span aria-hidden="true">♡</span><span aria-hidden="true">🛒</span></div></div></header>
    <nav className="border-b border-[#e4e7e9] bg-white"><div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm"><button type="button" className="rounded-sm bg-[#f2f4f5] px-4 py-3 font-medium">☰ &nbsp; All Category &nbsp;⌄</button><div className="hidden items-center gap-7 text-[#5f6c72] lg:flex">{categories.slice(1).map((item,index)=><span key={index}>{item} &nbsp;⌄</span>)}</div><span className="font-medium">☎ &nbsp;+1-202-555-0104</span></div></nav>
    <main className="mx-auto min-h-[640px] max-w-[1320px] px-5 py-10 sm:py-14"><Outlet/></main>
    <footer className="bg-[#191c1f] text-white"><div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-7 text-sm text-[#adb7bc] sm:flex-row sm:items-center sm:justify-between"><span>© Clicon eCommerce. All rights reserved</span><span>Follow us&nbsp;&nbsp; 𝕏&nbsp; f&nbsp; ◎&nbsp; ♡</span></div></footer>
  </div>;
}
