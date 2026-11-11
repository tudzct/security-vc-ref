import axios from 'axios';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchCatalogFilters, fetchProducts, queryToSearch } from '../api/catalog';
import type { CatalogFilters, CatalogUiError, ProductPage, ProductQuery } from '../api/catalog';
import { CatalogPagination } from '../components/catalog/CatalogPagination';
import { FilterSidebar } from '../components/catalog/FilterSidebar';
import { ProductCard } from '../components/catalog/ProductCard';

const defaultQuery: ProductQuery = { brands: [], tags: [], sort: 'popular', page: 1 };
const sortOptions = [['popular','Most Popular'],['price_asc','Price: Low to High'],['price_desc','Price: High to Low'],['newest','Newest']] as const;

export function ShopPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const parsed = useMemo(() => parseSearch(location.search), [location.search]);
  const query = parsed.ok ? parsed.query : defaultQuery;
  const [filters, setFilters] = useState<CatalogFilters>();
  const [filtersError, setFiltersError] = useState<CatalogUiError>();
  const [filtersLoading, setFiltersLoading] = useState(true);
  const [filterRetry, setFilterRetry] = useState(0);
  const [result, setResult] = useState<ProductPage>();
  const [resultError, setResultError] = useState<CatalogUiError>();
  const [resultLoading, setResultLoading] = useState(false);
  const [resultRetry, setResultRetry] = useState(0);
  const [searchDraft, setSearchDraft] = useState(query.q ?? '');
  const [priceDraft, setPriceDraft] = useState({ min: centsToInput(query.minPrice), max: centsToInput(query.maxPrice) });
  const [priceError, setPriceError] = useState<string>();
  const requestSequence = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    setFiltersLoading(true); setFiltersError(undefined);
    void fetchCatalogFilters(controller.signal).then(setFilters).catch((error: unknown)=>{ if(!axios.isCancel(error)) setFiltersError(asUiError(error)); }).finally(()=>{if(!controller.signal.aborted)setFiltersLoading(false);});
    return () => controller.abort();
  }, [filterRetry]);

  useEffect(() => {
    setSearchDraft(query.q ?? '');
    setPriceDraft({ min: centsToInput(query.minPrice), max: centsToInput(query.maxPrice) });
    setPriceError(undefined);
  }, [query.q, query.minPrice, query.maxPrice]);

  useEffect(() => {
    if (!parsed.ok) { setResultError({kind:'validation',message:'Please correct the highlighted fields.'}); setResult(undefined); return; }
    const controller = new AbortController();
    const sequence = ++requestSequence.current;
    setResultLoading(true); setResultError(undefined);
    void fetchProducts(parsed.query, controller.signal).then((page)=>{
      if(sequence!==requestSequence.current)return;
      setResult(page);
      if(page.pagination.page!==parsed.query.page) navigate({pathname:'/shop',search:queryToSearch({...parsed.query,page:page.pagination.page})},{replace:true});
    }).catch((error: unknown)=>{if(sequence===requestSequence.current&&!axios.isCancel(error))setResultError(asUiError(error));}).finally(()=>{if(sequence===requestSequence.current&&!controller.signal.aborted)setResultLoading(false);});
    return () => controller.abort();
  }, [location.search, navigate, parsed, resultRetry]);

  const apply = (next: ProductQuery) => navigate({ pathname:'/shop', search:queryToSearch(next) });
  const reset = () => navigate('/shop');
  const commitSearch = () => apply({...query,q:searchDraft.trim()||undefined,page:1});
  const commitPrice = () => {
    const min = parseMoney(priceDraft.min); const max = parseMoney(priceDraft.max);
    if (min === 'invalid' || max === 'invalid' || (typeof min==='number'&&typeof max==='number'&&min>max)) { setPriceError('Enter valid USD amounts with at most two decimals; minimum cannot exceed maximum.'); return; }
    setPriceError(undefined); apply({...query,minPrice:min,maxPrice:max,page:1});
  };
  const chips = buildChips(query, filters);

  return <div className="font-public-sans">
    <div className="bg-[#f2f4f5]"><div className="mx-auto flex h-[72px] max-w-[1320px] items-center px-4 text-sm text-[#5f6c72] xl:px-0">⌂&nbsp; Home&nbsp; › &nbsp;Shop&nbsp; › &nbsp;<span className="text-[#2da5f3]">Shop Grid</span></div></div>
    <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-4 py-10 lg:flex-row xl:px-0">
      {filtersLoading ? <aside className="w-full shrink-0 lg:w-[312px]"><StatePanel message="Loading catalog filters…"/></aside>
        : filtersError || !filters ? <aside className="w-full shrink-0 lg:w-[312px]"><StatePanel message={filtersError?.message ?? 'Unable to load filters.'} action="Retry" onAction={()=>setFilterRetry((value)=>value+1)}/></aside>
        : <FilterSidebar filters={filters} query={query} priceDraft={priceDraft} priceError={priceError} onPriceDraft={(field,value)=>setPriceDraft((current)=>({...current,[field]:value}))} onCommitPrice={commitPrice} onQuery={apply}/>} 
      <section className="min-w-0 flex-1">
        <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row">
          <form className="relative w-full sm:max-w-[424px]" onSubmit={(event)=>{event.preventDefault();commitSearch();}}><input className="h-11 w-full border border-[#e4e7e9] px-4 pr-12" aria-label="Search within shop" placeholder="Search for anything..." value={searchDraft} onChange={(e)=>setSearchDraft(e.target.value)}/><button type="submit" aria-label="Submit shop search" className="absolute right-0 top-0 h-11 w-11 text-xl">⌕</button></form>
          <label className="flex items-center gap-3 whitespace-nowrap text-sm">Sort by:<select className="h-11 border border-[#e4e7e9] bg-white px-4" value={query.sort} onChange={(e)=>apply({...query,sort:e.target.value as ProductQuery['sort'],page:1})}>{sortOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
        </div>
        <div className="mb-6 flex min-h-11 flex-wrap items-center justify-between gap-3 bg-[#f2f4f5] px-5 py-2 text-sm"><div className="flex flex-wrap items-center gap-3"><span className="text-[#5f6c72]">Active Filters:</span>{chips.length===0?<span>None</span>:chips.map((chip)=><button key={chip.key} type="button" aria-label={`Remove ${chip.label} filter`} onClick={()=>apply(chip.remove(query))} className="font-medium">{chip.label} <span aria-hidden className="ml-1 text-[#929fa5]">×</span></button>)}</div><strong aria-live="polite">{result?.pagination.totalItems.toLocaleString() ?? 0} Results found.</strong></div>
        {!parsed.ok && <StatePanel message="Please correct the highlighted fields." action="Reset filters" onAction={reset}/>} 
        {parsed.ok && resultError && <StatePanel message={resultError.message} action={resultError.kind==='validation'?'Reset filters':'Retry'} onAction={resultError.kind==='validation'?reset:()=>setResultRetry((value)=>value+1)}/>} 
        {parsed.ok && !resultError && resultLoading && !result && <StatePanel message="Loading products…"/>}
        {parsed.ok && !resultError && result && result.items.length===0 && <StatePanel message="No products match your search. Try changing your filters." action="Reset filters" onAction={reset}/>} 
        {parsed.ok && !resultError && result && result.items.length>0 && <><div className={resultLoading?'grid grid-cols-1 gap-4 opacity-55 sm:grid-cols-2 xl:grid-cols-4':'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'} aria-busy={resultLoading}>{result.items.map((product)=><ProductCard key={product.id} product={product}/>)}</div><CatalogPagination page={result.pagination.page} totalPages={result.pagination.totalPages} disabled={resultLoading} onPage={(page)=>apply({...query,page})}/></>}
      </section>
    </div>
  </div>;
}

type Parsed = { ok:true; query:ProductQuery } | { ok:false };
function parseSearch(search: string): Parsed {
  const params = new URLSearchParams(search); const allowed = new Set(['q','category','brand','tag','minPrice','maxPrice','rating','sort','page']);
  if ([...params.keys()].some((key)=>!allowed.has(key))) return {ok:false};
  const scalar = (key:string) => params.getAll(key).length>1 ? 'invalid' : params.get(key) ?? undefined;
  const q=scalar('q'), category=scalar('category'), minRaw=scalar('minPrice'), maxRaw=scalar('maxPrice'), rating=scalar('rating'), sort=scalar('sort'), pageRaw=scalar('page');
  if ([q,category,minRaw,maxRaw,rating,sort,pageRaw].includes('invalid')) return {ok:false};
  const brands=params.getAll('brand'), tags=params.getAll('tag');
  if(brands.some((v)=>!v)||tags.some((v)=>!v)||new Set(brands).size!==brands.length||new Set(tags).size!==tags.length||brands.length>20||tags.length>20)return {ok:false};
  const minPrice=parseInteger(minRaw), maxPrice=parseInteger(maxRaw), page=parseInteger(pageRaw)??1;
  if(minPrice==='invalid'||maxPrice==='invalid'||page==='invalid'||page<1||page>1_000_000||(typeof minPrice==='number'&&typeof maxPrice==='number'&&minPrice>maxPrice)||rating&&rating!=='5'||sort&&!sortOptions.some(([value])=>value===sort))return {ok:false};
  return {ok:true,query:{q:q?.trim()||undefined,category,brands,tags,minPrice,maxPrice,rating:rating==='5'?5:undefined,sort:(sort as ProductQuery['sort']|undefined)??'popular',page}};
}
function parseInteger(value:string|undefined): number|'invalid'|undefined { if(value===undefined)return undefined;if(!/^\d+$/.test(value))return'invalid';const parsed=Number(value);return Number.isSafeInteger(parsed)&&parsed<=100_000_000?parsed:'invalid'; }
function parseMoney(value:string): number|'invalid'|undefined { const trimmed=value.trim();if(!trimmed)return undefined;if(!/^\d+(?:\.\d{1,2})?$/.test(trimmed))return'invalid';const [whole,fraction='']=trimmed.split('.');const cents=Number(whole)*100+Number(`${fraction}00`.slice(0,2));return Number.isSafeInteger(cents)&&cents<=100_000_000?cents:'invalid'; }
function centsToInput(value:number|undefined):string { return value===undefined?'':(value/100).toFixed(value%100===0?0:2); }
function asUiError(error:unknown):CatalogUiError { return typeof error==='object'&&error!==null&&'kind'in error&&'message'in error?error as CatalogUiError:{kind:'shape',message:'Unable to load products. Please try again.'}; }
function buildChips(query:ProductQuery,filters?:CatalogFilters) { const label=(items:{slug:string;name:string}[]|undefined,slug:string)=>items?.find((item)=>item.slug===slug)?.name??slug; const chips:{key:string;label:string;remove:(q:ProductQuery)=>ProductQuery}[]=[]; if(query.q)chips.push({key:'q',label:`Search: ${query.q}`,remove:(q)=>({...q,q:undefined,page:1})}); if(query.category)chips.push({key:'category',label:label(filters?.categories,query.category),remove:(q)=>({...q,category:undefined,page:1})}); query.brands.forEach((value)=>chips.push({key:`brand-${value}`,label:label(filters?.brands,value),remove:(q)=>({...q,brands:q.brands.filter((item)=>item!==value),page:1})})); query.tags.forEach((value)=>chips.push({key:`tag-${value}`,label:label(filters?.tags,value),remove:(q)=>({...q,tags:q.tags.filter((item)=>item!==value),page:1})})); if(query.minPrice!==undefined||query.maxPrice!==undefined)chips.push({key:'price',label:`Price: ${query.minPrice===undefined?'Any':`$${query.minPrice/100}`} – ${query.maxPrice===undefined?'Any':`$${query.maxPrice/100}`}`,remove:(q)=>({...q,minPrice:undefined,maxPrice:undefined,page:1})}); if(query.rating===5)chips.push({key:'rating',label:'5 Star Rating',remove:(q)=>({...q,rating:undefined,page:1})}); return chips; }
function StatePanel({message,action,onAction}:{readonly message:string;readonly action?:string;readonly onAction?:()=>void}) { return <div className="flex min-h-40 flex-col items-center justify-center border border-[#e4e7e9] bg-[#fafafa] p-6 text-center"><p>{message}</p>{action&&onAction&&<button type="button" className="mt-4 bg-[#fa8232] px-5 py-2.5 font-semibold text-white" onClick={onAction}>{action}</button>}</div>; }
