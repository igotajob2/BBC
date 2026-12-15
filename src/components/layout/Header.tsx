import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, User, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { ThemeToggle } from '@/components/ThemeToggle';
import { NotificationToggle } from '@/components/NotificationPrompt';
import wpLogo from '@/assets/wp-logo.png';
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
        if (c.navigationLinks && c.navigationLinks.length > 0) setNavLinks(c.navigationLinks);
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
    if (searchQuery.trim()) { navigate(`/search?q=${encodeURIComponent(searchQuery)}`); setIsSearchOpen(false); }
  };

  const toggleMobileCategory = (id: string) => setExpandedMobileCategory(prev => prev === id ? null : id);

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border shadow-news-sm">
      <div className="bg-secondary">
        <div className="container flex items-center justify-between py-3">
          <Link to="/" className="flex items-center">
            <img src={wpLogo} alt="The Washington Post" className="h-8 md:h-10 w-auto" />
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <NotificationToggle />
            <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(!isSearchOpen)} className="text-secondary-foreground hover:text-primary">
              <Search className="h-5 w-5" />
            </Button>
            {isAdmin ? (
              <Link to="/admin/dashboard"><Button variant="ghost" size="icon" className="text-secondary-foreground hover:text-primary"><User className="h-5 w-5" /></Button></Link>
            ) : (
              <Link to="/admin/login"><Button variant="ghost" size="sm" className="text-secondary-foreground hover:text-primary"><User className="h-4 w-4 mr-1" />Login</Button></Link>
            )}
            <Button variant="ghost" size="icon" className="md:hidden text-secondary-foreground hover:text-primary" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
        {isSearchOpen && (
          <div className="container pb-3">
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input type="search" placeholder="Search news..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="bg-background/10 border-secondary-foreground/20 text-secondary-foreground placeholder:text-secondary-foreground/60" />
              <Button type="submit" variant="default" size="sm">Search</Button>
            </form>
          </div>
        )}
      </div>

      <nav className="hidden md:block bg-card overflow-hidden">
        <div className="container overflow-x-auto scrollbar-thin">
          <ul className="flex items-center gap-1 min-w-max">
            <li className="flex-shrink-0">
              <Link to="/"><Button variant={location.pathname === '/' ? 'navActive' : 'nav'} size="sm" className="rounded-none whitespace-nowrap text-xs lg:text-sm">Home</Button></Link>
            </li>
            {categoryTree.map(category => (
              <li key={category.id} className="flex-shrink-0">
                {category.children && category.children.length > 0 ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant={location.pathname.includes(`/category/${category.slug}`) ? 'navActive' : 'nav'} size="sm" className="rounded-none whitespace-nowrap text-xs lg:text-sm gap-1">
                        {category.name}<ChevronDown className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-[180px]">
                      <DropdownMenuItem asChild><Link to={`/category/${category.slug}`} className="w-full font-medium">All {category.name}</Link></DropdownMenuItem>
                      {category.children.map(child => (
                        <DropdownMenuItem key={child.id} asChild><Link to={`/category/${child.slug}`} className="w-full">{child.name}</Link></DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link to={`/category/${category.slug}`}>
                    <Button variant={location.pathname === `/category/${category.slug}` ? 'navActive' : 'nav'} size="sm" className="rounded-none whitespace-nowrap text-xs lg:text-sm">{category.name}</Button>
                  </Link>
                )}
              </li>
            ))}
            {navLinks.slice(1).map(item => (
              <li key={item.name} className="flex-shrink-0">
                <Link to={item.href}><Button variant={location.pathname === item.href ? 'navActive' : 'nav'} size="sm" className="rounded-none whitespace-nowrap text-xs lg:text-sm">{item.name}</Button></Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {isMenuOpen && (
        <nav className="md:hidden bg-card border-t border-border max-h-[70vh] overflow-y-auto">
          <ul className="container py-4 space-y-1">
            <li><Link to="/" onClick={() => setIsMenuOpen(false)} className={cn('block py-2 px-4 font-headline uppercase tracking-wide transition-colors', location.pathname === '/' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted')}>Home</Link></li>
            {categoryTree.map(category => (
              <li key={category.id}>
                {category.children && category.children.length > 0 ? (
                  <div>
                    <button onClick={() => toggleMobileCategory(category.id)} className={cn('w-full flex items-center justify-between py-2 px-4 font-headline uppercase tracking-wide transition-colors', location.pathname.includes(`/category/${category.slug}`) ? 'bg-primary/20 text-primary' : 'text-foreground hover:bg-muted')}>
                      {category.name}<ChevronRight className={cn('h-4 w-4 transition-transform', expandedMobileCategory === category.id && 'rotate-90')} />
                    </button>
                    {expandedMobileCategory === category.id && (
                      <div className="bg-muted/50 pl-4">
                        <Link to={`/category/${category.slug}`} onClick={() => setIsMenuOpen(false)} className="block py-2 px-4 text-sm text-foreground/80 hover:text-primary">All {category.name}</Link>
                        {category.children.map(child => (
                          <Link key={child.id} to={`/category/${child.slug}`} onClick={() => setIsMenuOpen(false)} className={cn('block py-2 px-4 text-sm transition-colors', location.pathname === `/category/${child.slug}` ? 'text-primary font-medium' : 'text-foreground/80 hover:text-primary')}>{child.name}</Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link to={`/category/${category.slug}`} onClick={() => setIsMenuOpen(false)} className={cn('block py-2 px-4 font-headline uppercase tracking-wide transition-colors', location.pathname === `/category/${category.slug}` ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted')}>{category.name}</Link>
                )}
              </li>
            ))}
            {navLinks.slice(1).map(item => (
              <li key={item.name}><Link to={item.href} onClick={() => setIsMenuOpen(false)} className={cn('block py-2 px-4 font-headline uppercase tracking-wide transition-colors', location.pathname === item.href ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted')}>{item.name}</Link></li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
