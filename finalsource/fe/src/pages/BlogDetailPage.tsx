import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { blogFailure, getBlogArticle, getBlogMetadata, type BlogArticle, type BlogMetadata } from '../api/blog';
import { BlogSidebar } from '../components/blog/BlogSidebar';
import { formatDate } from '../components/blog/blogFormat';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';

type Load<T> = { status: 'loading' } | { status: 'error'; message: string; code?: string } | { status: 'ready'; value: T };

export function BlogDetailPage() {
  const { slug = '' } = useParams();
  const [article, setArticle] = useState<Load<BlogArticle>>({ status: 'loading' });
  const [metadata, setMetadata] = useState<Load<BlogMetadata>>({ status: 'loading' });
  const load = useCallback(() => { const controller = new AbortController(); setArticle({ status: 'loading' }); window.scrollTo({ top: 0 }); getBlogArticle(slug, controller.signal).then((value) => setArticle({ status: 'ready', value })).catch((error: unknown) => { if (!controller.signal.aborted) { const failure = blogFailure(error); setArticle({ status: 'error', message: failure.message, code: failure.code }); } }); return () => controller.abort(); }, [slug]);
  const loadMeta = useCallback(() => { const controller = new AbortController(); setMetadata({ status: 'loading' }); getBlogMetadata(controller.signal).then((value) => setMetadata({ status: 'ready', value })).catch((error: unknown) => { if (!controller.signal.aborted) setMetadata({ status: 'error', message: blogFailure(error).message }); }); return () => controller.abort(); }, []);
  useEffect(() => load(), [load]); useEffect(() => loadMeta(), [loadMeta]);

  return <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, { label: 'Blog', to: '/blog' }, article.status === 'ready' ? article.value.title : 'Article']} mainClassName="blog-main">
    {article.status === 'loading' && <p className="blog-state" role="status">Loading article…</p>}
    {article.status === 'error' && <div className="blog-state" role="alert"><h1>{article.code === 'ARTICLE_NOT_FOUND' ? 'Article not found' : 'Unable to load article'}</h1><p>{article.message}</p><button onClick={load}>RETRY</button><Link to="/blog">BACK TO BLOG</Link></div>}
    {article.status === 'ready' && <div className="blog-layout"><article className="blog-detail"><div className="blog-meta"><span>{article.value.category.name}</span><span>{article.value.authorName}</span><span>{formatDate(article.value.publishedAt)} UTC</span><a href="#comments">{article.value.commentCount} comments</a></div><h1>{article.value.title}</h1><p className="blog-lead">{article.value.excerpt}</p>{article.value.imageUrl ? <img className="blog-cover" src={article.value.imageUrl} alt={article.value.imageAlt} /> : <div className="blog-image-fallback">Image unavailable</div>}<div className="blog-body">{article.value.body.map((block, index) => { switch (block.type) { case 'paragraph': return <p key={index}>{block.text}</p>; case 'heading': return <h2 key={index}>{block.text}</h2>; case 'list': return <ul key={index}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>; case 'quote': return <blockquote key={index}><p>{block.text}</p>{block.attribution && <cite>{block.attribution}</cite>}</blockquote>; case 'image': return <figure key={index}><img src={block.url} alt={block.alt} />{block.caption && <figcaption>{block.caption}</figcaption>}</figure>; default: return null; } })}</div><section className="blog-share"><h2>Share this article</h2><button disabled title="Social sharing is outside UC-020 scope.">Share</button><p>Social sharing is not available in this research scope.</p></section><section id="comments" className="blog-comments"><h2>Comments</h2><p>Comment reading and posting will be provided by UC-021.</p><textarea disabled aria-label="Comment input unavailable" placeholder="Comments are not available yet." /><button disabled>POST COMMENT</button></section></article>{metadata.status === 'ready' ? <BlogSidebar metadata={metadata.value} currentId={article.value.id} /> : <aside className="blog-sidebar blog-state">{metadata.status === 'loading' ? <p role="status">Loading blog navigation…</p> : <><p>{metadata.message}</p><button onClick={loadMeta}>RETRY SIDEBAR</button></>}</aside>}</div>}
  </CliconAuthLayout>;
}
