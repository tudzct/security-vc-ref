import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { fetchBlogArticle, fetchBlogMetadata } from '../api/blog';
import type { BlogArticle, BlogMetadata, BlogUiError } from '../api/blog';
import { BlogBody } from '../components/blog/BlogBody';
import { formatBlogDate } from '../components/blog/blog-format';
import { BlogImage } from '../components/blog/BlogImage';
import { BlogSidebar } from '../components/blog/BlogSidebar';
import { BlogStatePanel } from '../components/blog/BlogStatePanel';
import { BlogBreadcrumb } from './BlogListPage';

export function BlogDetailPage() {
  const { slug = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const validSlug = slug.length <= 160 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
  const [article, setArticle] = useState<BlogArticle>();
  const [articleError, setArticleError] = useState<BlogUiError>();
  const [articleLoading, setArticleLoading] = useState(false);
  const [articleRetry, setArticleRetry] = useState(0);
  const [metadata, setMetadata] = useState<BlogMetadata>();
  const [metadataError, setMetadataError] = useState<string>();
  const [metadataLoading, setMetadataLoading] = useState(true);
  const [metadataRetry, setMetadataRetry] = useState(0);
  const sequence = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    setMetadataLoading(true); setMetadataError(undefined);
    void fetchBlogMetadata(controller.signal).then(setMetadata).catch((error: unknown) => {
      if (!axios.isCancel(error)) setMetadataError(asUiError(error).message);
    }).finally(() => { if (!controller.signal.aborted) setMetadataLoading(false); });
    return () => controller.abort();
  }, [metadataRetry]);
  useEffect(() => {
    window.scrollTo({ top: 0 }); setArticle(undefined); setArticleError(undefined); setArticleLoading(false);
    if (!validSlug) { setArticleError({ kind: 'validation', message: 'Please correct the highlighted fields.' }); return; }
    const controller = new AbortController(); const request = ++sequence.current; setArticleLoading(true);
    void fetchBlogArticle(slug, controller.signal).then((result) => { if (request === sequence.current) setArticle(result); }).catch((error: unknown) => {
      if (request === sequence.current && !axios.isCancel(error)) setArticleError(asUiError(error));
    }).finally(() => { if (request === sequence.current && !controller.signal.aborted) setArticleLoading(false); });
    return () => controller.abort();
  }, [articleRetry, slug, validSlug]);
  useEffect(() => {
    if (article && location.hash === '#comments') requestAnimationFrame(() => document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth' }));
  }, [article, location.hash]);

  return <div className="font-public-sans">
    <BlogBreadcrumb current="Blog Detail" />
    <div className="mx-auto flex max-w-[1320px] flex-col gap-12 px-4 py-[72px] lg:flex-row xl:px-0">
      <BlogSidebar metadata={metadata} loading={metadataLoading} error={metadataError} currentArticleId={article?.id} onCategory={(category) => navigate(category ? `/blog?category=${encodeURIComponent(category)}` : '/blog')} onRetry={() => setMetadataRetry((value) => value + 1)} />
      <main className="min-w-0 flex-1">
        {articleLoading && !article && <BlogStatePanel message="Loading article…" />}
        {articleError && <BlogStatePanel message={articleError.message} action={articleError.kind === 'service' || articleError.kind === 'network' || articleError.kind === 'shape' ? 'Retry' : 'Back to blog'} onAction={articleError.kind === 'service' || articleError.kind === 'network' || articleError.kind === 'shape' ? () => setArticleRetry((value) => value + 1) : () => navigate('/blog')} />}
        {article && !articleError && <article>
          <BlogImage className="max-h-[520px] w-full rounded-sm object-cover" src={article.imageUrl} alt={article.imageAlt} />
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#475156]">
            <span><span aria-hidden className="text-[#fa8232]">◎</span> {article.authorName}</span>
            <Link className="hover:text-[#fa8232]" to={`/blog?category=${encodeURIComponent(article.category.slug)}`}>{article.category.name}</Link>
            <span><span aria-hidden className="text-[#fa8232]">□</span> {formatBlogDate(article.publishedAt)} UTC</span>
            <a className="hover:text-[#fa8232]" href="#comments"><span aria-hidden className="text-[#fa8232]">◌</span> {article.commentCount}</a>
          </div>
          <h1 className="mt-4 text-3xl font-semibold leading-tight text-[#191c1f] sm:text-4xl">{article.title}</h1>
          <p className="mt-4 text-lg leading-8 text-[#77878f]">{article.excerpt}</p>
          <div className="mt-8"><BlogBody blocks={article.body} /></div>
          <div className="mt-10 flex flex-wrap items-center gap-2 border-y border-[#e4e7e9] py-5"><span className="mr-2 font-semibold">Tags:</span>{article.tags.map((tag) => <Link key={tag.slug} className="border border-[#e4e7e9] px-3 py-1.5 text-sm hover:border-[#fa8232] hover:text-[#fa8232]" to={`/blog?tag=${encodeURIComponent(tag.slug)}`}>{tag.name}</Link>)}</div>
          <div className="mt-8 flex flex-wrap items-center gap-3"><span className="font-semibold">Share:</span>{['Facebook', 'X', 'Pinterest'].map((name) => <button key={name} type="button" disabled title="Social sharing is outside UC-020" className="rounded-full border border-[#e4e7e9] px-4 py-2 text-sm opacity-50">{name}</button>)}</div>
          <section id="comments" className="mt-12 scroll-mt-6 border border-[#e4e7e9] bg-[#fafafa] p-8" aria-labelledby="comments-title"><h2 id="comments-title" className="text-2xl font-semibold">Comments</h2><p className="mt-3 text-[#77878f]">Comment reading and posting are provided by UC-21. This integration is not available in UC-020.</p><button type="button" disabled className="mt-5 bg-[#fa8232] px-6 py-3 font-semibold text-white opacity-50">Post a comment</button></section>
          <Link className="mt-8 inline-block font-semibold text-[#fa8232]" to="/blog">← Back to blog</Link>
        </article>}
      </main>
    </div>
  </div>;
}

function asUiError(error: unknown): BlogUiError {
  return typeof error === 'object' && error !== null && 'kind' in error && 'message' in error
    ? error as BlogUiError : { kind: 'shape', message: 'Unable to complete your request. Please try again later.' };
}
