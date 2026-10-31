import { Link } from 'react-router-dom';
import type { BlogMetadata } from '../../api/blog';
import { formatDate } from './blogFormat';

export function BlogSidebar({ metadata, currentId }: { readonly metadata: BlogMetadata; readonly currentId?: string }) {
  return <aside className="blog-sidebar" aria-label="Blog navigation">
    <section><h2>CATEGORY</h2><Link to="/blog">All</Link>{metadata.categories.map((item) => <Link key={item.slug} to={`/blog?category=${item.slug}`}>{item.name}</Link>)}</section>
    <section><h2>LATEST BLOG</h2>{metadata.latest.filter((item) => item.id !== currentId).slice(0, 3).map((item) => <Link className="blog-latest" key={item.id} to={`/blog/${item.slug}`}>{item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span className="blog-image-fallback">Image unavailable</span>}<span><b>{item.title}</b><small>{formatDate(item.publishedAt)} UTC</small></span></Link>)}</section>
    {metadata.gallery.length > 0 && <section><h2>GALLERY</h2><div className="blog-gallery">{metadata.gallery.map((item) => <img key={item.url} src={item.url} alt={item.alt} />)}</div></section>}
    <section><h2>POPULAR TAG</h2><div className="blog-tags">{metadata.tags.map((item) => <Link key={item.slug} to={`/blog?tag=${item.slug}`}>{item.name}</Link>)}</div></section>
  </aside>;
}
