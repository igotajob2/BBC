import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, User, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { rebrandContent } from '@/lib/rebrand';
import { supabase } from '@/integrations/supabase/client';
import { ThemeToggle } from '@/components/ThemeToggle';
import { NotificationToggle } from '@/components/NotificationPrompt';
import bbcLogoDark from '@/assets/bbc-logo-dark.svg';
import bbcLogoLight from '@/assets/bbc-logo-light.svg';
import type { Category } from '@/lib/types';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const defaultNavigation = [
  { name: 'Home', href: '/' },
  { name: 'Live News', href: '/live-news' },
  { name: 'Opinion', href: '/opinion' },
  { name: 'Newspapers', href: '/newspapers' },
  { name: 'Albums', href: '/albums' },
  { name: 'Subscribe', href: '/subscribe' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [expandedMobileCategory, setExpandedMobileCategory] = useState<string | null>(null);
  const [navLinks, setNavLinks] = useState(defaultNavigation);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      const [catRes, navRes] = await Promise.all([
        supabase.from('categories').select('*').order('display_order').order('name'),
        supabase.from('editable_pages').select('content').eq('page_key', 'header').single(),
      ]);
      if (catRes.data) setCategories(catRes.data as Category[]);
      if (navRes.data?.content) {
        const c = navRes.data.content as { navigationLinks?: { name: string; href: string }[] };
        if (c.navigationLinks && c.navigationLinks.length > 0) setNavLinks(rebrandContent(c.navigationLinks));
      }
    };
    fetchData();
  }, []);

  const categoryTree = useMemo(() => {
    const parents = categories.filter(c => !c.parent_id);
    return parents.map(p => ({ ...p, children: categories.filter(c => c.parent_id === p.id) }));
  }, [categories]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
    }
  };

  const toggleMobileCategory = (id: string) => setExpandedMobileCategory(prev => prev === id ? null : id);

  const navItemClass = (active: boolean) => cn(
    'rule-link px-3 py-2 text-[11px] lg:text-xs font-mono uppercase tracking-[0.14em] transition-colors duration-300',
    active ? 'text-gold' : 'text-foreground/70 hover:text-foreground'
  );

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border">
      {/* Utility strip — inverted so the masthead reads as a separate object */}
      <div className="bg-secondary text-secondary-foreground">
        <div className="container flex h-9 items-center justify-between gap-4">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-secondary-foreground/70">
            <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-gold" />
            <span>British Broadcasting Corporation</span>
            <span className="hidden sm:inline text-secondary-foreground/30">/</span>
            <span className="hidden sm:inline">World Service</span>
          </div>

          <div className="flex items-center gap-0.5">
            <ThemeToggle />
            <NotificationToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="text-secondary-foreground hover:text-gold"
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </Button>
            {isAdmin ? (
              <Link to="/admin/dashboard">
                <Button variant="ghost" size="icon" className="text-secondary-foreground hover:text-gold" aria-label="Dashboard">
                  <User className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Link to="/admin/login">
                <Button variant="ghost" size="sm" className="text-secondary-foreground hover:text-gold font-mono text-[10px] uppercase tracking-[0.18em]">
                  <User className="h-3.5 w-3.5 mr-1.5" />Sign in
                </Button>
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-secondary-foreground hover:text-gold"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {isSearchOpen && (
          <div className="border-t border-secondary-foreground/15">
            <form onSubmit={handleSearch} className="container flex gap-0 py-3">
              <Input
                type="search"
                placeholder="Search BBC..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="rounded-none bg-transparent border-secondary-foreground/25 text-secondary-foreground placeholder:text-secondary-foreground/50 focus-visible:ring-gold"
              />
              <Button type="submit" className="rounded-none px-6">Search</Button>
            </form>
          </div>
        )}
      </div>

      {/* Masthead — one entrance, with rules drawn alongside it */}
      <div className="border-b border-border">
        <div className="container flex flex-col items-center gap-2 py-5 reveal">
          <div className="flex w-full items-center justify-center gap-5">
            <div className="rule-draw hidden h-px flex-1 bg-gold/50 md:block" />
            <Link to="/" className="block" aria-label="BBC home">
              <img
                src={bbcLogoDark}
                alt="BBC"
                className="hidden h-9 w-auto dark:block md:h-11"
              />
              <img
                src={bbcLogoLight}
                alt="BBC"
                className="block h-9 w-auto dark:hidden md:h-11"
              />
            </Link>
            <div className="rule-draw hidden h-px flex-1 bg-gold/50 md:block" style={{ '--delay': '80ms' } as React.CSSProperties} />
          </div>
          <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.28em] text-muted-foreground">
            <span>News</span><span className="text-gold">•</span><span>Live</span><span className="text-gold">•</span><span>Analysis</span>
          </div>
        </div>
      </div>

      {/* Desktop navigation — no entrance; it is used constantly */}
      <nav className="hidden md:block border-b border-border" aria-label="Primary">
        <div className="container overflow-x-auto scrollbar-thin">
          <ul className="flex min-w-max items-center gap-0.5">
            <li><Link to="/" className={navItemClass(location.pathname === '/')} data-active={location.pathname === '/'}><Button variant="ghost" size="sm" className="pointer-events-none h-auto p-0 font-mono text-[11px] uppercase tracking-[0.14em]">Home</Button></Link></li>
            {categoryTree.map(category => (
              <li key={category.id}>
                {category.children && category.children.length > 0 ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className={navItemClass(location.pathname.includes(`/category/${category.slug}`))}>
                        {category.name}<ChevronDown className="ml-1 inline h-3 w-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="rounded-none border-border bg-popover">
                      <DropdownMenuItem asChild><Link to={`/category/${category.slug}`} className="w-full">All {category.name}</Link></DropdownMenuItem>
                      {category.children.map(child => (
                        <DropdownMenuItem key={child.id} asChild><Link to={`/category/${child.slug}`} className="w-full">{child.name}</Link></DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link to={`/category/${category.slug}`} className={navItemClass(location.pathname === `/category/${category.slug}`)}>
                    <Button variant="ghost" size="sm" className="pointer-events-none h-auto p-0 font-mono text-[11px] uppercase tracking-[0.14em]">{category.name}</Button>
                  </Link>
                )}
              </li>
            ))}
            {navLinks.slice(1).map(item => (
              <li key={item.name}>
                <Link to={item.href} className={navItemClass(location.pathname === item.href)} data-active={location.pathname === item.href}>
                  <Button variant="ghost" size="sm" className="pointer-events-none h-auto p-0 font-mono text-[11px] uppercase tracking-[0.14em]">{item.name}</Button>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Mobile navigation */}
      {isMenuOpen && (
        <nav className="md:hidden border-t border-border bg-card" aria-label="Mobile">
          <ul className="container py-4 space-y-0.5">
            <li><Link to="/" onClick={() => setIsMenuOpen(false)} className={cn('block py-3 px-3 font-mono text-xs uppercase tracking-[0.14em]', location.pathname === '/' ? 'text-gold' : 'hover:text-gold')}>Home</Link></li>
            {categoryTree.map(category => (
              <li key={category.id}>
                {category.children && category.children.length > 0 ? (
                  <div>
                    <button onClick={() => toggleMobileCategory(category.id)} className={cn('flex w-full items-center justify-between py-3 px-3 font-mono text-xs uppercase tracking-[0.14em]', location.pathname.includes(`/category/${category.slug}`) ? 'text-gold' : 'hover:text-gold')}>
                      {category.name}<ChevronRight className={cn('h-4 w-4 transition-transform duration-300', expandedMobileCategory === category.id && 'rotate-90')} />
                    </button>
                    {expandedMobileCategory === category.id && (
                      <div className="border-l border-gold/40 pl-3">
                        <Link to={`/category/${category.slug}`} onClick={() => setIsMenuOpen(false)} className="block py-2 px-3 text-sm text-muted-foreground hover:text-gold">All {category.name}</Link>
                        {category.children.map(child => (
                          <Link key={child.id} to={`/category/${child.slug}`} onClick={() => setIsMenuOpen(false)} className={cn('block py-2 px-3 text-sm', location.pathname === `/category/${child.slug}` ? 'text-gold' : 'text-muted-foreground hover:text-gold')}>{child.name}</Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link to={`/category/${category.slug}`} onClick={() => setIsMenuOpen(false)} className={cn('block py-3 px-3 font-mono text-xs uppercase tracking-[0.14em]', location.pathname === `/category/${category.slug}` ? 'text-gold' : 'hover:text-gold')}>{category.name}</Link>
                )}
              </li>
            ))}
            {navLinks.slice(1).map(item => (
              <li key={item.name}>
                <Link to={item.href} onClick={() => setIsMenuOpen(false)} className={cn('block py-3 px-3 font-mono text-xs uppercase tracking-[0.14em]', location.pathname === item.href ? 'text-gold' : 'hover:text-gold')}>{item.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
