import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { BreakingNewsTicker } from '@/components/news/BreakingNewsTicker';

interface LayoutProps {
  children: ReactNode;
  showTicker?: boolean;
}

export function Layout({ children, showTicker = true }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      {showTicker && <BreakingNewsTicker />}
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
