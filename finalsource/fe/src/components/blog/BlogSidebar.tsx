import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { BlogMetadata } from '../../api/blog';

interface BlogSidebarProps {
  metadata: BlogMetadata | null;
  currentSlug?: string;
  activeCategory?: string;
  onCategorySelect?: (slug: string | null) => void;
}

export function BlogSidebar({ metadata, currentSlug, activeCategory, onCategorySelect }: BlogSidebarProps) {
  const latest = (metadata?.latest ?? []).filter((article) => article.slug !== currentSlug).slice(0, 3);

  return (
    <aside className="blog-sidebar" aria-label="Blog discovery">
      <section className="blog-side-panel blog-category-panel">
        <h2>Category</h2>
        <div className="blog-category-list">
          {onCategorySelect ? (
            <button type="button" aria-pressed={!activeCategory} onClick={() => onCategorySelect(null)}>
              <span className={!activeCategory ? 'blog-radio is-active' : 'blog-radio'} />All
            </button>
          ) : (
            <Link to="/blog"><span className="blog-radio" />All</Link>
          )}
          {(metadata?.categories ?? []).map((category) => (
            onCategorySelect ? (
              <button type="button" key={category.slug} aria-pressed={activeCategory === category.slug} onClick={() => onCategorySelect(category.slug)}>
                <span className={activeCategory === category.slug ? 'blog-radio is-active' : 'blog-radio'} />{category.name}
              </button>
            ) : (
              <Link key={category.slug} to={`/blog?category=${encodeURIComponent(category.slug)}`}>
                <span className="blog-radio" />{category.name}
              </Link>
            )
          ))}
        </div>
      </section>

      <section className="blog-side-panel blog-latest-panel">
        <h2>Latest Blog</h2>
        {latest.length === 0 && <p className="blog-side-muted">Latest articles will appear here.</p>}
        <div className="blog-latest-list">
          {latest.map((article) => (
            <Link className="blog-latest-item" key={article.id} to={`/blog/${encodeURIComponent(article.slug)}`}>
              <BlogImage src={article.imageUrl} alt={article.imageAlt} className="blog-latest-image" />
              <span className="blog-latest-copy">
                <span>{article.title}</span>
                <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="blog-side-panel blog-gallery-panel">
        <h2>Gallery</h2>
        <div className="blog-gallery-grid">
          {(metadata?.gallery ?? []).slice(0, 8).map((image) => (
            <BlogImage key={`${image.url}-${image.alt}`} src={image.url} alt={image.alt} className="blog-gallery-image" />
          ))}
        </div>
      </section>

      <section className="blog-side-panel blog-tags-panel">
        <h2>Popular Tag</h2>
        <div className="blog-tag-list">
          {(metadata?.tags ?? []).map((tag) => (
            <Link key={tag.slug} to={`/blog?tag=${encodeURIComponent(tag.slug)}`}>{tag.name}</Link>
          ))}
        </div>
      </section>
      {metadata === null && <p className="blog-side-muted" role="status">Sidebar details are unavailable while metadata loads.</p>}
    </aside>
  );
}

export function BlogImage({ src, alt, className }: { src: string | null; alt: string; className: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span className={`${className} blog-image-placeholder`} role="img" aria-label={alt}>Image unavailable</span>;
  return <img className={className} src={src} alt={alt} onError={() => setFailed(true)} />;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));
}

