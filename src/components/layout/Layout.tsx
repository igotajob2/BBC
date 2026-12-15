import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { BreakingNewsTicker } from '@/components/news/BreakingNewsTicker';
import { useScrollReveal } from '@/hooks/useScrollReveal';

interface LayoutProps {
  children: ReactNode;
  showTicker?: boolean;
}

export function Layout({ children, showTicker = true }: LayoutProps) {
  const location = useLocation();
  useScrollReveal();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      {showTicker && <BreakingNewsTicker />}
      {/* One entrance for the view container; its children arrive with it. */}
      <main key={location.pathname} className="flex-1 page-enter">{children}</main>
      <Footer />
    </div>
  );
}
