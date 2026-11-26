import axios from 'axios';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { blogQueryToSearch, fetchBlogArticles, fetchBlogMetadata } from '../api/blog';
import type { BlogMetadata, BlogPage, BlogQuery, BlogSort, BlogUiError } from '../api/blog';
import { BlogArticleCard } from '../components/blog/BlogArticleCard';
import { BlogPagination } from '../components/blog/BlogPagination';
import { BlogSidebar } from '../components/blog/BlogSidebar';
import { BlogStatePanel } from '../components/blog/BlogStatePanel';

const defaultQuery: BlogQuery = { sort: 'popular', page: 1 };
const sortOptions: ReadonlyArray<readonly [BlogSort, string]> = [['popular', 'Most Popular'], ['newest', 'Newest'], ['oldest', 'Oldest']];

export function BlogListPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const parsed = useMemo(() => parseBlogSearch(location.search), [location.search]);
  const query = parsed.ok ? parsed.query : defaultQuery;
  const [searchDraft, setSearchDraft] = useState(query.q ?? '');
  const [metadata, setMetadata] = useState<BlogMetadata>();
  const [metadataError, setMetadataError] = useState<string>();
  const [metadataLoading, setMetadataLoading] = useState(true);
  const [metadataRetry, setMetadataRetry] = useState(0);
  const [page, setPage] = useState<BlogPage>();
  const [pageError, setPageError] = useState<BlogUiError>();
  const [pageLoading, setPageLoading] = useState(false);
  const [pageRetry, setPageRetry] = useState(0);
  const sequence = useRef(0);

  useEffect(() => { setSearchDraft(query.q ?? ''); }, [query.q]);
  useEffect(() => {
    const controller = new AbortController();
    setMetadataLoading(true); setMetadataError(undefined);
    void fetchBlogMetadata(controller.signal).then(setMetadata).catch((error: unknown) => {
      if (!axios.isCancel(error)) setMetadataError(asUiError(error).message);
    }).finally(() => { if (!controller.signal.aborted) setMetadataLoading(false); });
    return () => controller.abort();
  }, [metadataRetry]);
  useEffect(() => {
    if (!parsed.ok) { setPage(undefined); setPageError({ kind: 'validation', message: 'Please correct the highlighted fields.' }); return; }
    const controller = new AbortController();
    const request = ++sequence.current;
    setPageLoading(true); setPageError(undefined);
    void fetchBlogArticles(parsed.query, controller.signal).then((result) => {
      if (request === sequence.current) setPage(result);
    }).catch((error: unknown) => {
      if (request === sequence.current && !axios.isCancel(error)) setPageError(asUiError(error));
    }).finally(() => { if (request === sequence.current && !controller.signal.aborted) setPageLoading(false); });
    return () => controller.abort();
  }, [parsed, pageRetry]);

  const apply = (next: BlogQuery) => navigate({ pathname: '/blog', search: blogQueryToSearch(next) });
  const clear = () => navigate('/blog');
  const submitSearch = () => {
    const trimmed = searchDraft.trim();
    if (Array.from(trimmed).length > 100) { setPageError({ kind: 'validation', message: 'Please correct the highlighted fields.' }); return; }
    apply({ ...query, q: trimmed || undefined, page: 1 });
  };

  return <div className="font-public-sans">
    <BlogBreadcrumb current="Blog" />
    <div className="mx-auto flex max-w-[1320px] flex-col gap-12 px-4 py-[72px] lg:flex-row xl:px-0">
      <BlogSidebar metadata={metadata} loading={metadataLoading} error={metadataError} selectedCategory={query.category} onCategory={(category) => apply({ ...query, category, page: 1 })} onRetry={() => setMetadataRetry((value) => value + 1)} />
      <section className="min-w-0 flex-1">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <form className="relative w-full sm:max-w-[424px]" onSubmit={(event) => { event.preventDefault(); submitSearch(); }}>
            <label className="sr-only" htmlFor="blog-search">Search blog articles</label>
            <input id="blog-search" className="h-11 w-full border border-[#e4e7e9] px-4 pr-12" placeholder="Search..." value={searchDraft} maxLength={100} disabled={pageLoading} onChange={(event) => setSearchDraft(event.target.value)} />
            <button type="submit" aria-label="Search blog articles" disabled={pageLoading} className="absolute right-0 top-0 h-11 w-11 text-xl disabled:opacity-50">⌕</button>
          </form>
          <label className="flex items-center gap-3 whitespace-nowrap text-sm">Sort by:
            <select className="h-11 min-w-[180px] border border-[#e4e7e9] bg-white px-4" value={query.sort} disabled={pageLoading} onChange={(event) => apply({ ...query, sort: event.target.value as BlogSort, page: 1 })}>{sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          </label>
        </div>
        {!parsed.ok && <BlogStatePanel message="Please correct the highlighted fields." action="Clear filters" onAction={clear} />}
        {parsed.ok && pageError && <BlogStatePanel message={pageError.message} action={pageError.kind === 'validation' ? 'Clear filters' : 'Retry'} onAction={pageError.kind === 'validation' ? clear : () => setPageRetry((value) => value + 1)} />}
        {parsed.ok && !pageError && pageLoading && !page && <BlogStatePanel message="Loading blog articles…" />}
        {parsed.ok && !pageError && page && page.items.length === 0 && <BlogStatePanel message="No published articles match these filters." action="Clear filters" onAction={clear} />}
        {parsed.ok && !pageError && page && page.items.length > 0 && <div aria-busy={pageLoading}>
          <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${pageLoading ? 'opacity-55' : ''}`}>{page.items.map((article) => <BlogArticleCard key={article.id} article={article} />)}</div>
          <BlogPagination page={page.page} totalPages={page.totalPages} disabled={pageLoading} onPage={(nextPage) => apply({ ...query, page: nextPage })} />
        </div>}
        <p className="mt-5 text-center text-xs text-[#77878f]">Publication dates are shown in UTC.</p>
      </section>
    </div>
  </div>;
}

export function BlogBreadcrumb({ current }: { readonly current: string }) {
  return <div className="bg-[#f2f4f5]"><div className="mx-auto flex h-[72px] max-w-[1320px] items-center px-4 text-sm text-[#5f6c72] xl:px-0">⌂&nbsp; Home&nbsp; › &nbsp;Pages&nbsp; › &nbsp;<span className="text-[#2da5f3]">{current}</span></div></div>;
}

type ParsedBlogSearch = { readonly ok: true; readonly query: BlogQuery } | { readonly ok: false };
function parseBlogSearch(search: string): ParsedBlogSearch {
  const params = new URLSearchParams(search);
  const allowed = new Set(['q', 'category', 'tag', 'sort', 'page']);
  if ([...params.keys()].some((key) => !allowed.has(key))) return { ok: false };
  const scalar = (key: string) => params.getAll(key).length > 1 ? 'invalid' : params.get(key) ?? undefined;
  const qRaw = scalar('q'); const category = scalar('category'); const tag = scalar('tag'); const sortRaw = scalar('sort'); const pageRaw = scalar('page');
  if ([qRaw, category, tag, sortRaw, pageRaw].includes('invalid')) return { ok: false };
  const q = qRaw?.trim() || undefined;
  const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const page = pageRaw === undefined ? 1 : Number(pageRaw);
  if ((q && Array.from(q).length > 100) || (category && (!slug.test(category) || category.length > 160))
    || (tag && (!slug.test(tag) || tag.length > 160)) || (sortRaw && !sortOptions.some(([value]) => value === sortRaw))
    || (pageRaw !== undefined && (!/^[1-9]\d*$/.test(pageRaw) || !Number.isSafeInteger(page) || page > 1_000_000))) return { ok: false };
  return { ok: true, query: { q, category, tag, sort: (sortRaw as BlogSort | undefined) ?? 'popular', page } };
}
function asUiError(error: unknown): BlogUiError {
  return typeof error === 'object' && error !== null && 'kind' in error && 'message' in error
    ? error as BlogUiError : { kind: 'shape', message: 'Unable to complete your request. Please try again later.' };
}
