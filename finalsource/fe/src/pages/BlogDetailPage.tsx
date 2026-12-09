import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBlogArticle, getBlogMetadata, type BlogArticle, type BlogMetadata, type BlogRequestError } from '../api/blog';
import { BlogImage, BlogSidebar } from '../components/blog/BlogSidebar';
import { BlogBreadcrumb } from './BlogListPage';
import './blog.css';

export function BlogDetailPage() {
  const { slug = '' } = useParams();
  const [article, setArticle] = useState<BlogArticle | null>(null);
  const [articleError, setArticleError] = useState<BlogRequestError | Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [metadata, setMetadata] = useState<BlogMetadata | null>(null);
  const [metadataError, setMetadataError] = useState(false);
  const [metadataRetry, setMetadataRetry] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setArticle(null);
    setArticleError(null);
    setLoading(true);
    const controller = new AbortController();
    getBlogArticle(slug, controller.signal)
      .then((result) => setArticle(result.article))
      .catch((error: unknown) => { if (!controller.signal.aborted) setArticleError(error instanceof Error ? error : new Error('Blog content is temporarily unavailable. Please try again later.')); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug, retry]);

  useEffect(() => {
    const controller = new AbortController();
    setMetadataError(false);
    getBlogMetadata(controller.signal)
      .then(setMetadata)
      .catch(() => { if (!controller.signal.aborted) setMetadataError(true); });
    return () => controller.abort();
  }, [metadataRetry]);

  const statusCode = (articleError as BlogRequestError | null)?.statusCode;
  const errorMessage = articleError?.message ?? 'Blog content is temporarily unavailable. Please try again later.';

  return (
    <main className="blog-page">
      <BlogBreadcrumb current={article?.title ?? 'Blog'} />
      <div className="site-width blog-layout blog-detail-layout">
        <BlogSidebar metadata={metadata} currentSlug={slug} />
        <section className="blog-detail-content" aria-label="Blog article">
          {metadataError && <div className="blog-inline-error" role="status">Related articles could not be loaded. <button type="button" onClick={() => setMetadataRetry((value) => value + 1)}>Retry sidebar</button></div>}
          {loading && <p className="blog-loading" role="status">Loading article…</p>}
          {!loading && articleError && (
            <div className="blog-error-card" role="alert">
              <p>{statusCode === 404 ? 'This article is not available.' : errorMessage}</p>
              {statusCode === 404 ? <Link className="blog-action-button" to="/blog">Back to blog</Link> : statusCode === 400 ? <Link className="blog-action-button" to="/blog">Return to blog</Link> : <button type="button" className="blog-action-button" onClick={() => setRetry((value) => value + 1)}>Retry</button>}
            </div>
          )}
          {!loading && article && (
            <article className="blog-detail-article">
              <div className="blog-detail-category">{article.category.name}</div>
              <h1>{article.title}</h1>
              <div className="blog-detail-meta">
                <span>◉ {article.authorName}</span>
                <time dateTime={article.publishedAt}>▣ {formatDate(article.publishedAt)}</time>
                <a href="#comments">◌ {article.commentCount} Comments</a>
              </div>
              <p className="blog-timezone-note">Dates shown in UTC.</p>
              <BlogImage src={article.imageUrl} alt={article.imageAlt} className="blog-detail-cover" />
              <div className="blog-body-content">
                {article.body.map((block, index) => {
                  switch (block.type) {
                    case 'paragraph': return <p key={index}>{block.text}</p>;
                    case 'heading': return <h2 key={index}>{block.text}</h2>;
                    case 'list': return <ul key={index}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
                    case 'quote': return <blockquote key={index}><p>{block.text}</p>{block.attribution && <cite>{block.attribution}</cite>}</blockquote>;
                    case 'image': return <figure key={index}><BlogImage src={block.url} alt={block.alt} className="blog-body-image" />{block.caption && <figcaption>{block.caption}</figcaption>}</figure>;
                  }
                })}
              </div>
              <div className="blog-detail-tags"><strong>Tags:</strong>{article.tags.map((tag) => <Link key={tag.slug} to={`/blog?tag=${encodeURIComponent(tag.slug)}`}>{tag.name}</Link>)}</div>
              <div className="blog-share-row"><span>Share article</span><button type="button" disabled aria-describedby="share-scope-note">Share</button><small id="share-scope-note">Social sharing is outside this use case.</small></div>
              <section className="blog-comments" id="comments" aria-labelledby="blog-comments-title">
                <h2 id="blog-comments-title">Comments ({article.commentCount})</h2>
                <p>Comment reading and posting are provided by a separate feature.</p>
                <form onSubmit={(event) => event.preventDefault()}>
                  <label htmlFor="blog-comment-disabled">Comment</label>
                  <textarea id="blog-comment-disabled" disabled placeholder="Comments are not available here yet." />
                  <button type="submit" disabled>Post comment</button>
                </form>
              </section>
            </article>
          )}
        </section>
      </div>
    </main>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));
}
