import { Outlet } from 'react-router-dom';
import { CliconFooter } from './CliconFooter';
import { CliconHeader } from './CliconHeader';

export function AppShell() {
  return (
    <div className="min-h-screen bg-white text-[#191c1f]">
      <CliconHeader />
      <main><Outlet /></main>
      <CliconFooter />
    </div>
  );
}
