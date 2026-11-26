import { Link } from 'react-router-dom';
import type { BlogMetadata } from '../../api/blog';
import { formatBlogDate } from './blog-format';
import { BlogImage } from './BlogImage';
import { BlogStatePanel } from './BlogStatePanel';

export function BlogSidebar({ metadata, loading, error, selectedCategory, currentArticleId, onCategory, onRetry }: {
  readonly metadata?: BlogMetadata;
  readonly loading: boolean;
  readonly error?: string;
  readonly selectedCategory?: string;
  readonly currentArticleId?: string;
  readonly onCategory: (slug?: string) => void;
  readonly onRetry: () => void;
}) {
  if (loading && !metadata) return <aside className="w-full shrink-0 lg:w-[400px]"><BlogStatePanel message="Loading blog sidebar…" /></aside>;
  if (error && !metadata) return <aside className="w-full shrink-0 lg:w-[400px]"><BlogStatePanel message={error} action="Retry" onAction={onRetry} /></aside>;
  if (!metadata) return null;
  const latest = metadata.latest.filter(({ id }) => id !== currentArticleId).slice(0, 3);
  return <aside className="w-full shrink-0 space-y-6 lg:w-[400px]">
    <section className="border border-[#e4e7e9] p-6"><h2 className="mb-5 font-semibold uppercase">Category</h2><div className="space-y-3">
      <Category label="All" active={!selectedCategory} onClick={() => onCategory()} />
      {metadata.categories.map((category) => <Category key={category.slug} label={category.name} active={selectedCategory === category.slug} onClick={() => onCategory(category.slug)} />)}
    </div></section>
    {latest.length > 0 && <section className="border border-[#e4e7e9] p-6"><h2 className="mb-6 font-semibold uppercase">Latest Blog</h2><div className="space-y-6">{latest.map((article) => <Link key={article.id} className="grid grid-cols-[104px_1fr] gap-4 hover:text-[#fa8232]" to={`/blog/${encodeURIComponent(article.slug)}`}><BlogImage className="h-20 w-[104px] object-cover" src={article.imageUrl} alt={article.imageAlt}/><span><span className="line-clamp-2 text-sm font-medium leading-5">{article.title}</span><span className="mt-2 block text-sm text-[#77878f]">{formatBlogDate(article.publishedAt)}</span></span></Link>)}</div></section>}
    {metadata.gallery.length > 0 && <section className="border border-[#e4e7e9] p-6"><h2 className="mb-6 font-semibold uppercase">Gallery</h2><div className="grid grid-cols-4 gap-3">{metadata.gallery.slice(0, 8).map((image, index) => <BlogImage key={`${image.url}-${index}`} className="aspect-square w-full object-cover" src={image.url} alt={image.alt}/>)}</div></section>}
    {metadata.tags.length > 0 && <section><h2 className="mb-4 font-semibold uppercase">Popular Tag</h2><div className="flex flex-wrap gap-2">{metadata.tags.map((tag) => <Link key={tag.slug} className="border border-[#e4e7e9] px-3 py-1.5 text-sm hover:border-[#fa8232] hover:text-[#fa8232]" to={`/blog?tag=${encodeURIComponent(tag.slug)}`}>{tag.name}</Link>)}</div></section>}
    {error && <p className="text-sm text-[#b42318]">{error} <button type="button" className="font-semibold underline" onClick={onRetry}>Retry</button></p>}
  </aside>;
}

function Category({ label, active, onClick }: { readonly label: string; readonly active: boolean; readonly onClick: () => void }) {
  return <button type="button" className="flex w-full items-center gap-3 text-left text-sm text-[#475156] hover:text-[#fa8232]" onClick={onClick}><span className={`h-5 w-5 rounded-full border ${active ? 'border-[6px] border-[#fa8232]' : 'border-[#c9cfd2]'}`} />{label}</button>;
}
