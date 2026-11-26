import type { BlogBodyBlock } from '../../api/blog';
import { BlogImage } from './BlogImage';

export function BlogBody({ blocks }: { readonly blocks: readonly BlogBodyBlock[] }) {
  return <div className="space-y-6 text-[17px] leading-8 text-[#475156]">{blocks.map((block, index) => {
    if (block.type === 'paragraph') return <p key={index}>{block.text}</p>;
    if (block.type === 'heading') return <h2 key={index} className="pt-2 text-2xl font-semibold text-[#191c1f]">{block.text}</h2>;
    if (block.type === 'list') return <ul key={index} className="list-disc space-y-2 pl-6">{block.items.map((item, itemIndex) => <li key={`${index}-${itemIndex}`}>{item}</li>)}</ul>;
    if (block.type === 'quote') return <blockquote key={index} className="border-l-4 border-[#fa8232] bg-[#fff7f0] p-6 text-xl italic text-[#191c1f]">“{block.text}”{block.attribution && <footer className="mt-3 text-sm not-italic text-[#77878f]">— {block.attribution}</footer>}</blockquote>;
    if (block.type === 'image') return <figure key={index}><BlogImage className="max-h-[520px] w-full object-cover" src={block.url} alt={block.alt}/>{block.caption && <figcaption className="mt-2 text-center text-sm text-[#77878f]">{block.caption}</figcaption>}</figure>;
    return null;
  })}</div>;
}
