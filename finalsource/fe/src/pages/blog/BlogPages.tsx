import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  getBlogArticle,
  getBlogArticles,
  getBlogError,
  getBlogMetadata,
  type BlogArticle,
  type BlogBodyBlock,
  type BlogCategory,
  type BlogListResult,
  type BlogMetadata,
  type BlogSummary,
  type BlogTag,
} from '../../api/blog';

const fallbackListError = 'Blog content is temporarily unavailable. Please try again later.';
const userIcon = '/uc020/blog-detail/assets/context/4b299.svg';
const calendarIcon = '/uc020/blog-detail/assets/context/e28dc.svg';
const commentIcon = '/uc020/blog-detail/assets/context/50f99.svg';
const searchIcon = '/uc020/blog-detail/assets/context/d10dc.svg';
const arrowIcon = '/uc020/blog-detail/assets/context/f5548.svg';
const categoryIcon = '/uc020/blog-detail/assets/context/aaf56.svg';
const shareOptions = [
  { name: 'WhatsApp', src: '/uc020/blog-detail/assets/context/6f3a7.svg', color: 'bg-[#1ce783]' },
  { name: 'Facebook', src: '/uc020/blog-detail/assets/context/549c2.svg', color: 'bg-[#4267b2]' },
  { name: 'Twitter', src: '/uc020/blog-detail/assets/context/6e59f.svg', color: 'bg-[#1da1f2]' },
  { name: 'LinkedIn', src: '/uc020/blog-detail/assets/context/98520.svg', color: 'bg-[#0077b5]' },
  { name: 'Pinterest', src: '/uc020/blog-detail/assets/context/3c55f.svg', color: 'bg-[#e60023]' },
  { name: 'Copy link', src: '/uc020/blog-detail/assets/context/d768f.svg', color: 'bg-[#7e8c94]' },
];

function formatPublishedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(date);
}

function useMetadata() {
  const [metadata, setMetadata] = useState<BlogMetadata | null>(null);
  const [metadataError, setMetadataError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setMetadataError(null);
    getBlogMetadata(controller.signal)
      .then(setMetadata)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setMetadataError(getBlogError(error, fallbackListError).message);
      });
    return () => controller.abort();
  }, [reloadToken]);

  return { metadata, metadataError, retryMetadata: () => setReloadToken((value) => value + 1) };
}

function updateParams(current: URLSearchParams, key: string, value: string | null): URLSearchParams {
  const next = new URLSearchParams(current);
  if (value) next.set(key, value);
  else next.delete(key);
  next.delete('page');
  return next;
}

function dateAndAuthor(article: BlogSummary) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm leading-5 text-[#5f6c72]">
      <span className="inline-flex items-center gap-2"><img src={userIcon} alt="" aria-hidden="true" className="h-5 w-5"/> {article.authorName}</span>
      <span className="inline-flex items-center gap-2"><img src={calendarIcon} alt="" aria-hidden="true" className="h-5 w-5"/> {formatPublishedAt(article.publishedAt)}</span>
      <a href="#comments" className="inline-flex items-center gap-2 hover:text-[#fa8232]" aria-label={article.commentCount + ' comments'}>
        <img src={commentIcon} alt="" aria-hidden="true" className="h-5 w-5"/>{article.commentCount}
      </a>
    </div>
  );
}

function SafeImage({ src, alt, className }: { src: string | null; alt: string; className: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) {
    return <div role="img" aria-label={alt} className={'grid place-items-center bg-[#f2f4f5] px-3 text-center text-sm text-[#5f6c72] ' + className}>Image unavailable</div>;
  }
  return <img src={src} alt={alt} onError={() => setFailed(true)} className={className}/>;
}

function SearchBox({ initialValue, onSearch, compact = false }: {
  initialValue: string;
  onSearch: (value: string) => void;
  compact?: boolean;
}) {
  const [value, setValue] = useState(initialValue);
  useEffect(() => setValue(initialValue), [initialValue]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value.trim());
  };
  return (
    <form onSubmit={submit} className={'flex h-11 items-center gap-2 border border-[#e4e7e9] bg-white px-3 ' + (compact ? 'w-full' : 'w-full')}>
      <label className="sr-only" htmlFor={compact ? 'blog-sidebar-search' : 'blog-list-search'}>Search blog articles</label>
      <input
        id={compact ? 'blog-sidebar-search' : 'blog-list-search'}
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          if ([...next].length <= 100) setValue(next);
        }}
        placeholder="Search..."
        className="min-w-0 flex-1 text-sm leading-5 text-[#191c1f] outline-none placeholder:text-[#77878f]"
      />
      <button type="submit" aria-label="Search articles" className="grid h-6 w-6 place-items-center"><img src={searchIcon} alt="" aria-hidden="true" className="h-5 w-5"/></button>
    </form>
  );
}

function Sidebar({ metadata, metadataError, retryMetadata, q, category, tag, onSearch, onCategory, onTag, currentSlug }: {
  metadata: BlogMetadata | null;
  metadataError: string | null;
  retryMetadata: () => void;
  q: string;
  category: string;
  tag: string;
  onSearch: (value: string) => void;
  onCategory: (value: string | null) => void;
  onTag: (value: string | null) => void;
  currentSlug?: string;
}) {
  const latest = (metadata?.latest ?? []).filter((item) => item.slug !== currentSlug).slice(0, 3);
  return (
    <aside className="space-y-6" aria-label="Blog filters and related content">
      <section className="border border-[#e4e7e9] p-5">
        <h2 className="mb-4 text-base font-medium uppercase leading-6">Search</h2>
        <SearchBox initialValue={q} onSearch={onSearch} compact />
      </section>
      <section className="border border-[#e4e7e9] p-5">
        <h2 className="mb-4 text-base font-medium uppercase leading-6">Category</h2>
        {metadataError ? <MetadataError message={metadataError} onRetry={retryMetadata} /> : (
          <ul className="space-y-3 text-sm leading-5 text-[#5f6c72]">
            <li><label className="flex cursor-pointer items-center gap-2"><input type="radio" name="blog-category" checked={!category} onChange={() => onCategory(null)} className="accent-[#fa8232]"/>All</label></li>
            {(metadata?.categories ?? []).map((item) => (
              <li key={item.slug}><label className="flex cursor-pointer items-center gap-2"><input type="radio" name="blog-category" checked={category === item.slug} onChange={() => onCategory(item.slug)} className="accent-[#fa8232]"/>{item.name}</label></li>
            ))}
            {metadata && metadata.categories.length === 0 && <li className="text-[#77878f]">No published categories</li>}
          </ul>
        )}
      </section>
      <section className="border border-[#e4e7e9] p-5">
        <h2 className="mb-4 text-base font-medium uppercase leading-6">Latest Blog</h2>
        {metadataError ? <MetadataError message={metadataError} onRetry={retryMetadata} /> : latest.length ? (
          <ul className="space-y-4">
            {latest.map((item) => <li key={item.id} className="flex gap-3">
              <Link to={'/blog/' + encodeURIComponent(item.slug)} className="h-[80px] w-[104px] shrink-0 overflow-hidden bg-[#f2f4f5]">
                <SafeImage src={item.imageUrl} alt={item.imageAlt} className="h-full w-full object-cover"/>
              </Link>
              <div className="min-w-0">
                <Link to={'/blog/' + encodeURIComponent(item.slug)} className="line-clamp-2 text-sm leading-5 text-[#191c1f] hover:text-[#fa8232]">{item.title}</Link>
                <p className="mt-1 text-sm leading-5 text-[#77878f]">{formatPublishedAt(item.publishedAt)}</p>
              </div>
            </li>)}
          </ul>
        ) : <p className="text-sm leading-5 text-[#77878f]">No published articles yet.</p>}
      </section>
      <section className="border border-[#e4e7e9] p-5">
        <h2 className="mb-4 text-base font-medium uppercase leading-6">Gallery</h2>
        {metadataError ? <MetadataError message={metadataError} onRetry={retryMetadata} /> : (
          <div className="grid grid-cols-4 gap-2">
            {(metadata?.gallery ?? []).map((image, index) => <SafeImage key={image.url + index} src={image.url} alt={image.alt} className="aspect-square w-full object-cover"/>)}
          </div>
        )}
      </section>
      <section>
        <h2 className="mb-4 text-base font-medium uppercase leading-6">Popular Tag</h2>
        {metadataError ? <MetadataError message={metadataError} onRetry={retryMetadata} /> : (
          <div className="flex flex-wrap gap-2">
            {(metadata?.tags ?? []).map((item) => <button key={item.slug} type="button" onClick={() => onTag(tag === item.slug ? null : item.slug)} aria-pressed={tag === item.slug} className={'border px-3 py-1.5 text-sm leading-5 ' + (tag === item.slug ? 'border-[#fa8232] text-[#fa8232]' : 'border-[#e4e7e9] text-[#191c1f] hover:border-[#fa8232] hover:text-[#fa8232]')}>{item.name}</button>)}
            {metadata && metadata.tags.length === 0 && <p className="text-sm leading-5 text-[#77878f]">No published tags</p>}
          </div>
        )}
      </section>
    </aside>
  );
}

function MetadataError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div role="alert" className="text-sm leading-5 text-[#5f6c72]"><p>{message}</p><button type="button" onClick={onRetry} className="mt-2 text-[#fa8232] underline">Retry sidebar</button></div>;
}

function ArticleCard({ article }: { article: BlogSummary }) {
  return (
    <article className="flex min-w-0 flex-col border border-[#e4e7e9] p-6">
      <Link to={'/blog/' + encodeURIComponent(article.slug)} className="mb-6 block aspect-[360/248] overflow-hidden bg-[#f2f4f5]">
        <SafeImage src={article.imageUrl} alt={article.imageAlt} className="h-full w-full object-cover"/>
      </Link>
      {dateAndAuthor(article)}
      <Link to={'/blog/' + encodeURIComponent(article.slug)} className="mt-3 line-clamp-2 text-xl font-medium leading-7 text-[#191c1f] hover:text-[#fa8232]">{article.title}</Link>
      <p className="mt-3 line-clamp-3 flex-1 text-base leading-6 text-[#77878f]">{article.excerpt}</p>
      <Link to={'/blog/' + encodeURIComponent(article.slug)} className="mt-6 inline-flex w-fit items-center gap-3 border border-[#ffe7d6] px-5 py-3 text-sm font-semibold uppercase leading-5 text-[#fa8232] hover:bg-[#fff3eb]">Read more <img src={arrowIcon} alt="" aria-hidden="true" className="h-4 w-4"/></Link>
    </article>
  );
}

export function BlogListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryString = searchParams.toString();
  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const tag = searchParams.get('tag') ?? '';
  const sort = searchParams.get('sort') ?? 'popular';
  const { metadata, metadataError, retryMetadata } = useMetadata();
  const [result, setResult] = useState<BlogListResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    getBlogArticles(queryString, controller.signal)
      .then(setResult)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(getBlogError(cause, fallbackListError).message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [queryString, reloadToken]);

  const setFilter = (key: string, value: string | null) => setSearchParams(updateParams(searchParams, key, value));
  const onSearch = (value: string) => setFilter('q', value || null);
  const changePage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
  };
  const pages = useMemo(() => {
    const total = result?.totalPages ?? 0;
    const current = result?.page ?? 1;
    const first = Math.max(1, Math.min(current - 2, total - 5));
    return Array.from({ length: Math.max(0, Math.min(6, total)) }, (_, index) => first + index);
  }, [result?.page, result?.totalPages]);
  const clearFilters = () => setSearchParams(new URLSearchParams());

  return (
    <main className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-8 px-5 py-12 lg:grid-cols-[400px_minmax(0,1fr)] xl:px-0" data-node-id="494:17620">
      <Sidebar metadata={metadata} metadataError={metadataError} retryMetadata={retryMetadata} q={q} category={category} tag={tag}
        onSearch={onSearch} onCategory={(value) => setFilter('category', value)} onTag={(value) => setFilter('tag', value)}/>
      <section aria-label="Blog articles">
        <div className="mb-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <SearchBox initialValue={q} onSearch={onSearch}/>
          <label className="flex shrink-0 items-center gap-3 text-sm leading-5 text-[#191c1f]">Sort by:
            <select aria-label="Sort articles" value={sort} onChange={(event) => setFilter('sort', event.target.value)} className="h-11 min-w-[180px] border border-[#e4e7e9] bg-white px-3 text-sm text-[#5f6c72]">
              <option value="popular">Most Popular</option><option value="newest">Newest</option><option value="oldest">Oldest</option>
            </select>
          </label>
        </div>
        {loading && <p role="status" className="py-12 text-center text-[#5f6c72]">Loading articles…</p>}
        {!loading && error && <div role="alert" className="border border-[#e4e7e9] p-8 text-center"><p className="text-[#5f6c72]">{error}</p><button type="button" onClick={() => setReloadToken((value) => value + 1)} className="mt-4 text-[#fa8232] underline">Retry</button></div>}
        {!loading && !error && result && result.items.length === 0 && <div className="border border-[#e4e7e9] p-12 text-center"><h2 className="text-xl font-semibold">No articles found</h2><p className="mt-2 text-[#5f6c72]">Try another search or clear your filters.</p><button type="button" onClick={clearFilters} className="mt-4 text-[#fa8232] underline">Clear filters</button></div>}
        {!loading && !error && result && result.items.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">{result.items.map((article) => <ArticleCard key={article.id} article={article}/>)}</div>
            <nav aria-label="Blog pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <button type="button" disabled={result.page <= 1} onClick={() => changePage(result.page - 1)} aria-label="Previous page" className="grid h-10 w-10 place-items-center rounded-full border border-[#fa8232] text-[#fa8232] disabled:opacity-40">←</button>
              {pages.map((item) => <button key={item} type="button" aria-current={item === result.page ? 'page' : undefined} onClick={() => changePage(item)} className={'h-10 min-w-10 rounded-full border px-3 text-sm ' + (item === result.page ? 'border-[#fa8232] bg-[#fa8232] text-white' : 'border-[#e4e7e9] text-[#191c1f]')}>{String(item).padStart(2, '0')}</button>)}
              <button type="button" disabled={result.page >= result.totalPages} onClick={() => changePage(result.page + 1)} aria-label="Next page" className="grid h-10 w-10 place-items-center rounded-full border border-[#fa8232] text-[#fa8232] disabled:opacity-40">→</button>
            </nav>
          </>
        )}
      </section>
    </main>
  );
}

function BodyBlock({ block }: { block: BlogBodyBlock }) {
  if (block.type === 'heading') return <h2 className="mt-8 text-2xl font-semibold leading-8">{block.text}</h2>;
  if (block.type === 'paragraph') return <p className="mt-6 text-base leading-7 text-[#5f6c72]">{block.text}</p>;
  if (block.type === 'list') return <ul className="mt-6 list-disc space-y-2 pl-6 text-base leading-7 text-[#5f6c72]">{block.items.map((item, index) => <li key={item + index}>{item}</li>)}</ul>;
  if (block.type === 'quote') return <blockquote className="mt-8 border-l-4 border-[#fa8232] bg-[#fff3eb] px-8 py-6 text-lg leading-7">{block.text}{block.attribution && <footer className="mt-3 text-sm text-[#5f6c72]">{block.attribution}</footer>}</blockquote>;
  if (block.type !== 'image') return null;
  return <figure className="mt-8"><SafeImage src={block.url} alt={block.alt} className="max-h-[480px] w-full object-cover"/>{block.caption && <figcaption className="mt-2 text-sm text-[#77878f]">{block.caption}</figcaption>}</figure>;
}

function ArticleContent({ article }: { article: BlogArticle }) {
  return <div className="min-w-0">
      <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-[#5f6c72]"><span className="inline-flex items-center gap-2"><img src={categoryIcon} alt="" className="h-5 w-5"/>{article.category.name}</span>{dateAndAuthor(article)}</div>
    <h1 className="mt-5 text-3xl font-semibold leading-tight text-[#191c1f] md:text-4xl">{article.title}</h1>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-[#5f6c72]">By {article.authorName}</p>
      <div className="flex items-center gap-2" aria-label="Article sharing is disabled">
        {shareOptions.map((option) => <button key={option.name} type="button" disabled title="Sharing is outside this use case" aria-label={option.name + ' sharing is disabled'} className={'grid h-10 w-10 cursor-not-allowed place-items-center rounded-full ' + option.color}><img src={option.src} alt="" aria-hidden="true" className="h-4 w-4"/></button>)}
      </div>
    </div>
    <div className="mt-8">{article.body.map((block, index) => <BodyBlock key={block.type + index} block={block}/>)}</div>
    <section id="comments" className="mt-14 border-t border-[#e4e7e9] pt-8">
      <h2 className="text-xl font-semibold">Comments</h2>
      <p className="mt-3 text-sm leading-6 text-[#5f6c72]">Comments are managed separately. Comment reading and posting are not enabled in this use case.</p>
      <fieldset disabled className="mt-5 grid gap-4 opacity-60 md:grid-cols-2">
        <label className="text-sm">Full Name<input className="mt-2 h-11 w-full border border-[#e4e7e9] px-3" disabled/></label>
        <label className="text-sm">Email Address<input className="mt-2 h-11 w-full border border-[#e4e7e9] px-3" disabled/></label>
        <label className="text-sm md:col-span-2">Comment<textarea className="mt-2 min-h-28 w-full border border-[#e4e7e9] p-3" disabled/></label>
        <button type="button" disabled className="w-fit bg-[#fa8232] px-5 py-3 text-sm font-semibold uppercase text-white">Post comment</button>
      </fieldset>
    </section>
  </div>;
}

export function BlogDetailPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { metadata, metadataError, retryMetadata } = useMetadata();
  const [article, setArticle] = useState<BlogArticle | null>(null);
  const [error, setError] = useState<{ message: string; code: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setArticle(null);
    setError(null);
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    getBlogArticle(slug, controller.signal)
      .then(setArticle)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(getBlogError(cause, fallbackListError));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug, location.key, reloadToken]);

  const sidebarSearch = (value: string) => {
    const params = new URLSearchParams();
    if (value) params.set('q', value);
    navigate({ pathname: '/blog', search: params.toString() ? '?' + params.toString() : '' });
  };
  const sidebarCategory = (value: string | null) => {
    const params = new URLSearchParams();
    if (value) params.set('category', value);
    navigate({ pathname: '/blog', search: params.toString() ? '?' + params.toString() : '' });
  };
  const sidebarTag = (value: string | null) => {
    const params = new URLSearchParams();
    if (value) params.set('tag', value);
    navigate({ pathname: '/blog', search: params.toString() ? '?' + params.toString() : '' });
  };
  const articleTags: BlogTag[] = article?.tags ?? [];
  const category: BlogCategory | null = article?.category ?? null;

  return (
    <main className="mx-auto w-full max-w-[1320px] px-5 py-12 xl:px-0" data-node-id="494:18663">
      {loading && <p role="status" className="py-20 text-center text-[#5f6c72]">Loading article…</p>}
      {!loading && error && <div role="alert" className="mx-auto max-w-xl border border-[#e4e7e9] p-10 text-center"><h1 className="text-2xl font-semibold">{error.code === 'ARTICLE_NOT_FOUND' ? 'Article not found' : 'Blog unavailable'}</h1><p className="mt-3 text-[#5f6c72]">{error.message}</p><Link to="/blog" className="mt-5 inline-block text-[#fa8232] underline">Back to blog</Link>{error.code !== 'ARTICLE_NOT_FOUND' && <button type="button" onClick={() => setReloadToken((value) => value + 1)} className="ml-4 text-[#fa8232] underline">Retry</button>}</div>}
      {!loading && article && (
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_390px]">
          <div className="lg:col-span-2"><SafeImage src={article.imageUrl} alt={article.imageAlt} className="aspect-[1290/610] w-full object-cover"/></div>
          <article>
            <ArticleContent article={article}/>
            <div className="mt-8 flex flex-wrap gap-2">{articleTags.map((item) => <Link key={item.slug} to={'/blog?tag=' + encodeURIComponent(item.slug)} className="border border-[#e4e7e9] px-3 py-1.5 text-sm hover:border-[#fa8232] hover:text-[#fa8232]">{item.name}</Link>)}</div>
          </article>
          <Sidebar metadata={metadata} metadataError={metadataError} retryMetadata={retryMetadata} q="" category={category?.slug ?? ''} tag=""
            onSearch={sidebarSearch} onCategory={sidebarCategory} onTag={sidebarTag} currentSlug={article.slug}/>
        </div>
      )}
    </main>
  );
}
