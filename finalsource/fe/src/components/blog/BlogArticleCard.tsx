import { Link } from 'react-router-dom';
import type { BlogSummary } from '../../api/blog';
import { formatBlogDate } from './blog-format';
import { BlogImage } from './BlogImage';

export function BlogArticleCard({ article }: { readonly article: BlogSummary }) {
  return <article className="flex min-h-[572px] flex-col rounded-sm border border-[#e4e7e9] bg-white p-6">
    <Link to={`/blog/${encodeURIComponent(article.slug)}`} aria-label={`Read ${article.title}`}>
      <BlogImage className="h-[248px] w-full object-cover" src={article.imageUrl} alt={article.imageAlt} />
    </Link>
    <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#475156]">
      <span><span aria-hidden className="text-[#fa8232]">◎</span> {article.authorName}</span>
      <span><span aria-hidden className="text-[#fa8232]">□</span> {formatBlogDate(article.publishedAt)}</span>
      <Link className="hover:text-[#fa8232]" to={`/blog/${encodeURIComponent(article.slug)}#comments`}><span aria-hidden className="text-[#fa8232]">◌</span> {article.commentCount}</Link>
    </div>
    <Link className="mt-3 text-lg font-semibold leading-6 text-[#191c1f] hover:text-[#fa8232]" to={`/blog/${encodeURIComponent(article.slug)}`}>{article.title}</Link>
    <p className="mt-3 line-clamp-3 leading-6 text-[#77878f]">{article.excerpt}</p>
    <Link className="mt-auto w-fit border-2 border-[#ffe7d6] px-6 py-3 text-sm font-bold uppercase tracking-wide text-[#fa8232] hover:border-[#fa8232]" to={`/blog/${encodeURIComponent(article.slug)}`}>Read more <span aria-hidden>→</span></Link>
  </article>;
}
