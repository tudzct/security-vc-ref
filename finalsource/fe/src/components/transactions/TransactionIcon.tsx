export type IconName = 'overview' | 'balance' | 'transactions' | 'bills' | 'expenses' | 'goals' | 'settings' | 'logout' | 'game' | 'bag' | 'food' | 'movie' | 'taxi' | 'chevrons' | 'search' | 'bell';
const paths: Record<IconName, string> = {
  overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  balance: 'M20 7V4H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h16v-5 M4 8h16v8h-6V8 M16 12h.1',
  transactions: 'M3 7h17 M16 3l4 4-4 4 M21 17H4 M8 13l-4 4 4 4',
  bills: 'M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2z M14.5 8c-3-2-7 2-3 4s0 6-3 4 M12 6v12',
  expenses: 'M2 5h20v14H2z M5 9h.1 M19 15h.1 M14 8c-4-2-6 2-2 4s1 5-2 3 M12 7v10',
  goals: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2 M12 2v5 M12 17v5 M2 12h5 M17 12h5',
  settings: 'M9 3l1-2h4l1 2 3 1 2 3-1 3 1 3-2 3-3 1-1 2h-4l-1-2-3-1-2-3 1-3-1-3 2-3z M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
  logout: 'M9 3H3v18h6 M8 12h13 M16 7l5 5-5 5',
  game: 'M7 5h10c3 0 5 4 5 9 0 5-3 5-5 1H7c-2 4-5 4-5-1 0-5 2-9 5-9 M5 10h6 M8 7v6 M16 9h.1 M19 12h.1',
  bag: 'M5 7h14v15H5z M9 10V5a3 3 0 0 1 6 0v5',
  food: 'M4 3h16v18H4z M8 6v7 M10 6v7 M8 10h2 M9 13v5 M15 6v12 M15 6c4 1 4 6 0 6',
  movie: 'M3 8h18v13H3z M3 8l-1-5 18-2 1 5 M5 2l4 5 M12 1l4 5 M9 12l7 3-7 3z',
  taxi: 'M3 21V9h7v12 M10 21V3h7v8 M13 21v-8h9v8 M6 12h.1 M6 16h.1 M13 7h.1 M17 16h.1 M20 16h.1 M17 19h3',
  chevrons: 'M5 6l6 6-6 6 M12 6l6 6-6 6',
  search: 'M17 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0 M15 15l6 6',
  bell: 'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z M10 21h4',
};
export function TransactionIcon({ name, className = '' }: { name: IconName; className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
