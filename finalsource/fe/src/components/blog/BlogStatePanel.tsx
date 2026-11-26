export function BlogStatePanel({ message, action, onAction }: { readonly message: string; readonly action?: string; readonly onAction?: () => void }) {
  return <div className="flex min-h-48 flex-col items-center justify-center rounded-sm border border-[#e4e7e9] bg-[#fafafa] p-8 text-center" role="status">
    <p className="max-w-lg text-[#475156]">{message}</p>
    {action && onAction && <button type="button" className="mt-5 bg-[#fa8232] px-6 py-3 text-sm font-bold uppercase tracking-wide text-white hover:bg-[#de732d]" onClick={onAction}>{action}</button>}
  </div>;
}
