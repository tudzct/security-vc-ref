import type { ReactNode } from 'react';
import type { CatalogFilters, ProductQuery } from '../../api/catalog';

interface FilterSidebarProps {
  readonly filters: CatalogFilters;
  readonly query: ProductQuery;
  readonly priceDraft: { min: string; max: string };
  readonly priceError?: string;
  readonly onPriceDraft: (field: 'min' | 'max', value: string) => void;
  readonly onCommitPrice: () => void;
  readonly onQuery: (query: ProductQuery) => void;
}

const presets = [
  ['All Price', undefined, undefined], ['Under $20', undefined, 1999], ['$25 to $100', 2500, 10000],
  ['$100 to $300', 10000, 30000], ['$300 to $500', 30000, 50000],
  ['$500 to $1,000', 50000, 100000], ['$1,000 to $10,000', 100000, 1000000],
] as const;

export function FilterSidebar(props: FilterSidebarProps) {
  const { filters, query, onQuery } = props;
  const range = filters.priceRange;
  const sliderMin = range?.min ?? 0;
  const sliderMax = range?.max ?? 0;
  const lower = Math.min(sliderMax, Math.max(sliderMin, query.minPrice ?? sliderMin));
  const upper = Math.max(sliderMin, Math.min(sliderMax, query.maxPrice ?? sliderMax));
  const toggle = (field: 'brands'|'tags', value: string) => {
    const current = query[field];
    onQuery({ ...query, [field]: current.includes(value) ? current.filter((item)=>item!==value) : [...current,value], page: 1 });
  };
  return <aside className="w-full shrink-0 lg:w-[312px]">
    <FilterSection title="CATEGORY">
      <Radio label="All Categories" checked={!query.category} onChange={() => onQuery({ ...query, category: undefined, page: 1 })}/>
      {filters.categories.map((item)=><Radio key={item.slug} label={item.name} checked={query.category===item.slug} onChange={() => onQuery({ ...query, category:item.slug, page:1 })}/>) }
    </FilterSection>
    <FilterSection title="PRICE RANGE">
      <div className="relative mb-5 h-5" aria-label="Price range controls">
        <input aria-label="Minimum price slider" className="absolute top-1 w-full accent-[#fa8232]" type="range" min={sliderMin} max={sliderMax} disabled={!range || sliderMin===sliderMax} value={lower} onChange={(event)=>onQuery({...query,minPrice:Number(event.target.value),page:1})}/>
        <input aria-label="Maximum price slider" className="absolute top-1 w-full accent-[#fa8232]" type="range" min={sliderMin} max={sliderMax} disabled={!range || sliderMin===sliderMax} value={upper} onChange={(event)=>onQuery({...query,maxPrice:Number(event.target.value),page:1})}/>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input aria-label="Min price" className="h-10 border border-[#e4e7e9] px-3 text-sm" placeholder="Min price" inputMode="decimal" value={props.priceDraft.min} onChange={(e)=>props.onPriceDraft('min',e.target.value)} onKeyDown={(e)=>{if(e.key==='Enter')props.onCommitPrice();}} onBlur={props.onCommitPrice}/>
        <input aria-label="Max price" className="h-10 border border-[#e4e7e9] px-3 text-sm" placeholder="Max price" inputMode="decimal" value={props.priceDraft.max} onChange={(e)=>props.onPriceDraft('max',e.target.value)} onKeyDown={(e)=>{if(e.key==='Enter')props.onCommitPrice();}} onBlur={props.onCommitPrice}/>
      </div>
      {props.priceError && <p className="mt-2 text-sm text-[#c0392b]" role="alert">{props.priceError}</p>}
      <div className="mt-4 space-y-3">{presets.map(([label,min,max])=><Radio key={label} label={label} checked={query.minPrice===min&&query.maxPrice===max} onChange={()=>onQuery({...query,minPrice:min,maxPrice:max,page:1})}/>)}</div>
    </FilterSection>
    <FilterSection title="POPULAR BRANDS">
      <div className="grid grid-cols-2 gap-x-3 gap-y-3">{filters.brands.map((item)=><label key={item.slug} className="flex min-w-0 items-center gap-2 text-sm"><input className="h-5 w-5 accent-[#fa8232]" type="checkbox" checked={query.brands.includes(item.slug)} onChange={()=>toggle('brands',item.slug)}/><span className="truncate">{item.name}</span></label>)}</div>
    </FilterSection>
    <FilterSection title="POPULAR TAG">
      <div className="flex flex-wrap gap-2">{filters.tags.map((item)=><button type="button" key={item.slug} aria-pressed={query.tags.includes(item.slug)} onClick={()=>toggle('tags',item.slug)} className={`border px-3 py-1.5 text-sm ${query.tags.includes(item.slug)?'border-[#fa8232] bg-[#fff3eb] text-[#fa8232]':'border-[#e4e7e9] bg-white hover:border-[#fa8232]'}`}>{item.name}</button>)}</div>
    </FilterSection>
    <div className="border-2 border-[#ffe7d6] p-5 text-center">
      <img className="mx-auto h-44 w-full object-contain" src="/images/products/product-16.png" alt="Featured smartwatch collection"/>
      <p className="mt-4 text-2xl font-semibold">WATCH <span className="text-[#fa8232]">SERIES 7</span></p>
      <p className="mt-3 text-xl font-semibold">Heavy on Features.<br/>Light on Price.</p>
      <p className="my-4 text-sm text-[#77878f]">Only for: <strong className="ml-2 bg-[#ebc80c] px-3 py-2 text-[#191c1f]">$299 USD</strong></p>
      <button disabled title="Cart behavior belongs to another use case" className="mb-3 w-full bg-[#fa8232] py-3 font-semibold text-white opacity-60" type="button">🛒 ADD TO CART</button>
      <button disabled title="Product detail belongs to another use case" className="w-full border-2 border-[#fa8232] py-3 font-semibold text-[#fa8232] opacity-60" type="button">VIEW DETAILS →</button>
    </div>
  </aside>;
}

function FilterSection({ title, children }: { readonly title: string; readonly children: ReactNode }) { return <section className="border-b border-[#e4e7e9] py-6 first:pt-0"><h2 className="mb-4 font-semibold">{title}</h2>{children}</section>; }
function Radio({ label, checked, onChange }: { readonly label: string; readonly checked: boolean; readonly onChange: () => void }) { return <label className="mb-3 flex items-center gap-2 text-sm last:mb-0"><input className="h-5 w-5 accent-[#fa8232]" type="radio" checked={checked} onChange={onChange}/><span>{label}</span></label>; }
