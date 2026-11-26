# repair-003 — Isolate shared date formatting from the article component

The UC-020 frontend lint reports `react-refresh/only-export-components` in `finalsource/fe/src/components/blog/BlogArticleCard.tsx` because the component module also exports the non-component `formatBlogDate` helper.

Make the smallest technical correction: move the shared UTC date-formatting helper into a focused non-component module under `src/components/blog/`, import it from `BlogArticleCard`, `BlogSidebar`, and `BlogDetailPage`, and leave display output and all UI behavior unchanged. Do not change API behavior, design, dependencies, or unrelated files. Do not create or run tests. Re-run ESLint for all UC-020 frontend files and require zero errors or warnings.
