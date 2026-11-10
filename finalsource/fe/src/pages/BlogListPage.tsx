import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { blogFailure, getBlogArticles, getBlogMetadata, type BlogMetadata, type BlogPage, type BlogSort } from '../api/blog';
import { BlogSidebar } from '../components/blog/BlogSidebar';
import { formatDate } from '../components/blog/blogFormat';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';

type Load<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; value: T };
const allowedSorts = new Set<BlogSort>(['newest', 'oldest', 'popular']);

export function BlogListPage() {
  const [params, setParams] = useSearchParams();
  const query = useMemo(() => ({ q: params.get('q') ?? undefined, category: params.get('category') ?? undefined, tag: params.get('tag') ?? undefined, sort: allowedSorts.has(params.get('sort') as BlogSort) ? params.get('sort') as BlogSort : 'popular', page: Number(params.get('page') ?? 1) }), [params]);
  const [search, setSearch] = useState(query.q ?? '');
  const [metadata, setMetadata] = useState<Load<BlogMetadata>>({ status: 'loading' });
  const [page, setPage] = useState<Load<BlogPage>>({ status: 'loading' });

  const loadMeta = useCallback(() => { const controller = new AbortController(); setMetadata({ status: 'loading' }); getBlogMetadata(controller.signal).then((value) => setMetadata({ status: 'ready', value })).catch((error: unknown) => { if (!controller.signal.aborted) setMetadata({ status: 'error', message: blogFailure(error).message }); }); return () => controller.abort(); }, []);
  useEffect(() => loadMeta(), [loadMeta]);
  useEffect(() => { const controller = new AbortController(); setPage({ status: 'loading' }); getBlogArticles({ ...query, page: Number.isInteger(query.page) && query.page > 0 ? query.page : 1 }, controller.signal).then((value) => setPage({ status: 'ready', value })).catch((error: unknown) => { if (!controller.signal.aborted) setPage({ status: 'error', message: blogFailure(error).message }); }); return () => controller.abort(); }, [query]);
  useEffect(() => setSearch(query.q ?? ''), [query.q]);

  const replace = (changes: Record<string, string | undefined>) => { const next = new URLSearchParams(params); for (const [key, value] of Object.entries(changes)) { if (value) next.set(key, value); else next.delete(key); } next.set('page', '1'); setParams(next); };
  const submit = (event: FormEvent) => { event.preventDefault(); replace({ q: search.trim() || undefined }); };
  const clear = () => { setSearch(''); setParams(new URLSearchParams()); };

  return <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, 'Blog']} mainClassName="blog-main">
    <div className="blog-layout">
      <section className="blog-content" aria-labelledby="blog-title">
        <div className="blog-toolbar"><div><p>CLICON EDITORIAL</p><h1 id="blog-title">Latest news and practical guides</h1></div><form onSubmit={submit}><label className="sr-only" htmlFor="blog-search">Search articles</label><input id="blog-search" value={search} onChange={(event) => setSearch(event.target.value)} maxLength={100} placeholder="Search articles..." /><button>SEARCH</button></form><label>Sort by<select value={query.sort} onChange={(event) => replace({ sort: event.target.value })}><option value="popular">Most Popular</option><option value="newest">Newest</option><option value="oldest">Oldest</option></select></label></div>
        {page.status === 'loading' && <p className="blog-state" role="status">Loading articles…</p>}
        {page.status === 'error' && <div className="blog-state" role="alert"><p>{page.message}</p><button onClick={() => setParams(new URLSearchParams(params))}>RETRY</button><Link to="/blog">Open unfiltered blog</Link></div>}
        {page.status === 'ready' && page.value.items.length === 0 && <div className="blog-state"><h2>No articles found</h2><p>Try a different keyword or clear the selected filters.</p><button onClick={clear}>CLEAR FILTERS</button></div>}
        {page.status === 'ready' && page.value.items.length > 0 && <><div className="blog-grid">{page.value.items.map((article) => <article className="blog-card" key={article.id}>{article.imageUrl ? <Link to={`/blog/${article.slug}`}><img src={article.imageUrl} alt={article.imageAlt} /></Link> : <div className="blog-image-fallback">Image unavailable</div>}<div className="blog-card-copy"><div className="blog-meta"><span>{article.authorName}</span><span>{formatDate(article.publishedAt)} UTC</span><Link to={`/blog/${article.slug}#comments`}>{article.commentCount} comments</Link></div><h2><Link to={`/blog/${article.slug}`}>{article.title}</Link></h2><p>{article.excerpt}</p><Link className="blog-read" to={`/blog/${article.slug}`}>READ MORE <span aria-hidden="true">→</span></Link></div></article>)}</div><nav className="blog-pagination" aria-label="Blog pages">{Array.from({ length: page.value.totalPages }, (_, index) => index + 1).map((number) => <button key={number} aria-current={number === page.value.page ? 'page' : undefined} onClick={() => { const next = new URLSearchParams(params); next.set('page', String(number)); setParams(next); }}>{number}</button>)}</nav></>}
      </section>
      {metadata.status === 'loading' && <aside className="blog-sidebar"><p role="status">Loading blog navigation…</p></aside>}
      {metadata.status === 'error' && <aside className="blog-sidebar blog-state" role="alert"><p>{metadata.message}</p><button onClick={loadMeta}>RETRY SIDEBAR</button></aside>}
      {metadata.status === 'ready' && <BlogSidebar metadata={metadata.value} />}
    </div>
  </CliconAuthLayout>;
}
