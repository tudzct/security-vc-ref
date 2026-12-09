import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { getBlogArticles, getBlogMetadata, type BlogArticlePage, type BlogMetadata, type BlogRequestError } from '../api/blog';
import { BlogImage, BlogSidebar } from '../components/blog/BlogSidebar';
import './blog.css';

const ALLOWED_FILTERS = new Set(['q', 'category', 'tag', 'sort', 'page']);
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function invalidSearch(search: string): string | null {
  const params = new URLSearchParams(search);
  for (const key of params.keys()) {
    if (!ALLOWED_FILTERS.has(key)) return 'This blog filter is not supported.';
    if (params.getAll(key).length > 1) return 'Repeated filters are not supported.';
  }
  const query = params.get('q');
  if (query !== null && Array.from(query.trim()).length > 100) return 'Search must be 100 characters or fewer.';
  for (const key of ['category', 'tag']) {
    const value = params.get(key);
    if (value !== null && !SLUG_PATTERN.test(value)) return 'One of the selected filters is invalid.';
  }
  const sort = params.get('sort');
  if (sort !== null && !['newest', 'oldest', 'popular'].includes(sort)) return 'The selected sort order is invalid.';
  const page = params.get('page');
  if (page !== null && (!/^\d+$/.test(page) || Number(page) < 1 || Number(page) > 1_000_000)) return 'The selected page is invalid.';
  return null;
}

function getFilters(search: string) {
  const params = new URLSearchParams(search);
  const q = params.get('q')?.trim();
  return {
    ...(q ? { q } : {}),
    ...(params.get('category') ? { category: params.get('category') as string } : {}),
    ...(params.get('tag') ? { tag: params.get('tag') as string } : {}),
    ...(params.get('sort') ? { sort: params.get('sort') as string } : {}),
    ...(params.get('page') ? { page: params.get('page') as string } : {}),
  };
}

export function BlogListPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [keywordDraft, setKeywordDraft] = useState(searchParams.get('q') ?? '');
  const [pageData, setPageData] = useState<BlogArticlePage | null>(null);
  const [listError, setListError] = useState<BlogRequestError | Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [metadata, setMetadata] = useState<BlogMetadata | null>(null);
  const [metadataError, setMetadataError] = useState(false);
  const [metadataRetry, setMetadataRetry] = useState(0);
  const [listRetry, setListRetry] = useState(0);
  const filterError = useMemo(() => invalidSearch(location.search), [location.search]);
  const activeFilters = useMemo(() => getFilters(location.search), [location.search]);

  useEffect(() => setKeywordDraft(new URLSearchParams(location.search).get('q') ?? ''), [location.search]);

  useEffect(() => {
    const controller = new AbortController();
    setMetadataError(false);
    getBlogMetadata(controller.signal)
      .then(setMetadata)
      .catch(() => { if (!controller.signal.aborted) setMetadataError(true); });
    return () => controller.abort();
  }, [metadataRetry]);

  useEffect(() => {
    if (filterError) {
      setLoading(false);
      setPageData(null);
      setListError(new Error(filterError));
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setListError(null);
    getBlogArticles(activeFilters, controller.signal)
      .then(setPageData)
      .catch((error: unknown) => { if (!controller.signal.aborted) setListError(error instanceof Error ? error : new Error('Blog content is temporarily unavailable. Please try again later.')); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [location.search, filterError, listRetry, activeFilters]);

  function updateFilter(key: 'category' | 'tag' | 'sort', value: string | null) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value); else next.delete(key);
      next.delete('page');
      return next;
    });
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      const value = keywordDraft.trim();
      if (value) next.set('q', value); else next.delete('q');
      next.delete('page');
      return next;
    });
  }

  function changePage(nextPage: number) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (nextPage <= 1) next.delete('page'); else next.set('page', String(nextPage));
      return next;
    });
  }

  function clearFilters() {
    setSearchParams(new URLSearchParams());
  }

  const displayError = listError?.message ?? 'Blog content is temporarily unavailable. Please try again later.';

  return (
    <main className="blog-page">
      <BlogBreadcrumb current="Blog" />
      <div className="site-width blog-layout">
        <BlogSidebar
          metadata={metadata}
          activeCategory={activeFilters.category}
          onCategorySelect={(category) => updateFilter('category', category)}
        />
        <section className="blog-list-content" aria-labelledby="blog-list-title">
          <h1 id="blog-list-title" className="sr-only">Blog articles</h1>
          <div className="blog-controls">
            <form className="blog-search" role="search" onSubmit={submitSearch}>
              <label className="sr-only" htmlFor="blog-search-input">Search blog articles</label>
              <input id="blog-search-input" value={keywordDraft} maxLength={200} onChange={(event) => { if (Array.from(event.target.value).length <= 100) setKeywordDraft(event.target.value); }} placeholder="Search..." disabled={loading} />
              <button type="submit" aria-label="Search articles" disabled={loading}>⌕</button>
            </form>
            <label className="blog-sort">Sort by:
              <select value={activeFilters.sort ?? 'popular'} onChange={(event) => updateFilter('sort', event.target.value)} disabled={loading}>
                <option value="popular">Most Popular</option>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </label>
          </div>
          <p className="blog-timezone-note">Dates shown in UTC.</p>

          {metadataError && <div className="blog-inline-error" role="status">Sidebar details could not be loaded. <button type="button" onClick={() => setMetadataRetry((value) => value + 1)}>Retry sidebar</button></div>}
          {filterError && <div className="blog-error-card" role="alert"><p>{filterError}</p><button type="button" className="blog-action-button" onClick={clearFilters}>Return to unfiltered blog</button></div>}
          {!filterError && loading && <p className="blog-loading" role="status">Loading articles…</p>}
          {!filterError && !loading && listError && <div className="blog-error-card" role="alert"><p>{displayError}</p><button type="button" className="blog-action-button" onClick={() => setListRetry((value) => value + 1)}>Retry</button></div>}
          {!filterError && !loading && !listError && pageData?.items.length === 0 && (
            <div className="blog-empty-state"><strong>No articles found.</strong><p>Try another search or clear your filters.</p><button type="button" className="blog-action-button" onClick={clearFilters}>Clear filters</button></div>
          )}
          {!filterError && !loading && !listError && (pageData?.items.length ?? 0) > 0 && (
            <>
              <div className="blog-card-grid">
                {pageData?.items.map((article) => <BlogArticleCard key={article.id} article={article} />)}
              </div>
              {pageData && <BlogPagination page={pageData.page} totalPages={pageData.totalPages} onChange={changePage} />}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function BlogArticleCard({ article }: { article: BlogArticlePage['items'][number] }) {
  return (
    <article className="blog-article-card">
      <Link className="blog-card-image-link" to={`/blog/${encodeURIComponent(article.slug)}`} aria-label={`Read ${article.title}`}>
        <BlogImage src={article.imageUrl} alt={article.imageAlt} className="blog-card-image" />
      </Link>
      <div className="blog-card-body">
        <div className="blog-card-meta">
          <span>◉ {article.authorName}</span>
          <time dateTime={article.publishedAt}>▣ {formatDate(article.publishedAt)}</time>
          <Link to={`/blog/${encodeURIComponent(article.slug)}#comments`} aria-label={`${article.commentCount} comments`}>◌ {article.commentCount}</Link>
        </div>
        <h2><Link to={`/blog/${encodeURIComponent(article.slug)}`}>{article.title}</Link></h2>
        <p>{article.excerpt}</p>
        <Link className="blog-read-more" to={`/blog/${encodeURIComponent(article.slug)}`}>Read more <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  );
}

function BlogPagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  const visiblePages = Array.from({ length: Math.min(totalPages, 6) }, (_, index) => {
    const start = Math.min(Math.max(1, page - 2), Math.max(1, totalPages - 5));
    return start + index;
  });
  return (
    <nav className="blog-pagination" aria-label="Blog article pages">
      <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)}>←</button>
      {visiblePages.map((value) => <button type="button" key={value} aria-current={value === page ? 'page' : undefined} onClick={() => onChange(value)}>{String(value).padStart(2, '0')}</button>)}
      <button type="button" aria-label="Next page" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>→</button>
    </nav>
  );
}

export function BlogBreadcrumb({ current }: { current: string }) {
  return <div className="breadcrumb-bar"><nav className="site-width breadcrumb-content" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">›</span><span>Pages</span><span aria-hidden="true">›</span><span aria-current="page">{current}</span></nav></div>;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));
}
