import { NavLink } from 'react-router-dom';

const items = [
  ['Dashboard', '/account/dashboard', '98df26c60418ef6369df258a5b46f2faae30df316f2b4a4bc62ceb413dead3d6'],
  ['Order History', '', '35446705cbbbbfd1bda034f55095a629285d380e94b541bce5e319dbcc8b2d7c'],
  ['Track Order', '/track-order', '982ad876a35ab0b20f675ff016123a0320bf021950b9a5ecfdb370f932f9ac24'],
  ['Shopping Cart', '/cart', '74a00ac1081915525d72ed515cdbcc57c0c44a1e6cf4637946d4ad31af0e2f5a'],
  ['Wishlist', '/wishlist', '8b930a6de748a5ed0b82f4a76c31b25cbd6170f2351ceeeaea2452d475bf65f6'],
  ['Compare', '/compare', 'd1d4a70ae5d3697de697506e4e771eca17b8b9ba523fdd40fa24a7cd58cab8e7'],
  ['Cards & Address', '', '1fd9a350e4de6d050e82f0614917af3d0999813be6e3b99ce3a28d9209f27fb1'],
  ['Browsing History', '/account/browsing-history', '99a2a38838a2583f1deb59d19e0b87a9fed7d28c40d92dda76517d4a33abc2b6'],
  ['Settings', '/account/settings', '6a44dfc7f0d5cd49a87b4d293ead14329acda26138ea10efd1b44472e162bebf'],
  ['Log-out', '', '4201b37443b2406563bde40e31b11b554c1e7be5b92ea416256082551de74851'],
];

const rowClass = 'flex min-h-10 items-center gap-3 px-6 py-2 text-sm';

export function AccountSidebar({ historyDesign = false }: { historyDesign?: boolean }) {
  return <nav aria-label="Account navigation" className={`h-fit rounded-[4px] border border-[#e4e7e9] py-3 ${historyDesign ? 'shadow-[0_8px_32px_#191c1f14]' : 'shadow-sm'}`}>
    {items.map(([label, path, icon]) => {
      const display = historyDesign && label === 'Settings' ? 'Setting' : label;
      const graphic = <img src={`/design/${label === 'Settings' ? 'uc014' : 'uc011'}/${icon}.svg`} className="h-5 w-5 shrink-0 group-aria-[current=page]:brightness-0 group-aria-[current=page]:invert" alt="" />;
      return path ? <NavLink key={label} to={path} end className={({ isActive }) =>
        `group ${rowClass} ${isActive ? 'bg-[#fa8232] font-semibold text-white' : 'text-[#5f6c72]'}`}>
        {graphic}{display}
      </NavLink> : <span key={label} aria-disabled="true" title="Available in a separate account feature."
        className={`${rowClass} ${historyDesign ? 'text-[#5f6c72]' : 'text-gray-400'}`}>
        {graphic}{display}{!historyDesign && ' — unavailable'}
      </span>;
    })}
  </nav>;
}
