import { Outlet } from 'react-router-dom';
import { CliconFooter } from './CliconFooter';
import { CliconHeader } from './CliconHeader';
import { TrackingProvider } from '../../context/TrackingContext';

export function AppShell() {
  return (
    <TrackingProvider>
      <div className="min-h-screen bg-white text-[#191c1f]">
        <CliconHeader />
        <main><Outlet /></main>
        <CliconFooter />
      </div>
    </TrackingProvider>
  );
}
