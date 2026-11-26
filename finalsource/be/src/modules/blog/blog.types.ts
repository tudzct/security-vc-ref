export const blogSortValues = ['newest', 'oldest', 'popular'] as const;
export type BlogSort = (typeof blogSortValues)[number];

export interface BlogListQuery {
  readonly q?: string;
  readonly category?: string;
  readonly tag?: string;
  readonly sort: BlogSort;
  readonly page: number;
}

export interface BlogSummary {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly excerpt: string;
  readonly imageUrl: string | null;
  readonly imageAlt: string;
  readonly authorName: string;
  readonly category: { readonly slug: string; readonly name: string };
  readonly tags: ReadonlyArray<{ readonly slug: string; readonly name: string }>;
  readonly publishedAt: string;
  readonly commentCount: number;
}

export type BlogBodyBlock =
  | { readonly type: 'paragraph' | 'heading'; readonly text: string }
  | { readonly type: 'list'; readonly items: readonly string[] }
  | { readonly type: 'quote'; readonly text: string; readonly attribution: string | null }
  | { readonly type: 'image'; readonly url: string; readonly alt: string; readonly caption: string | null };
