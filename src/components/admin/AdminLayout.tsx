import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  FolderOpen, 
  Settings, 
  LogOut,
  Menu,
  X,
  Home,
  Megaphone,
  Palette,
  Radio,
  Newspaper,
  BarChart3,
  Users,
  History,
  Image,
  PenSquare,
  Flag,
  Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface AdminLayoutProps {
  children: ReactNode;
  title?: string;
}

type PermissionKey = 
  | 'can_manage_articles'
  | 'can_manage_categories'
  | 'can_manage_advertisements'
  | 'can_manage_polls'
  | 'can_manage_newspapers'
  | 'can_manage_live_updates'
  | 'can_manage_submissions'
  | 'can_manage_users'
  | 'can_view_logs'
  | 'can_manage_settings'
  | 'can_manage_banners'
  | 'can_manage_albums'
  | 'can_manage_pages';

interface NavItem {
  name: string;
  href: string;
  icon: typeof LayoutDashboard;
  permission?: PermissionKey;
}

const allNavItems: NavItem[] = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Subscriptions', href: '/admin/subscriptions', icon: Newspaper, permission: 'can_manage_submissions' },
  { name: 'Articles', href: '/admin/articles', icon: FileText, permission: 'can_manage_articles' },
  { name: 'Categories', href: '/admin/categories', icon: FolderOpen, permission: 'can_manage_categories' },
  { name: 'Live Updates', href: '/admin/live-updates', icon: Radio, permission: 'can_manage_live_updates' },
  { name: 'Newspapers', href: '/admin/newspapers', icon: Newspaper, permission: 'can_manage_newspapers' },
  { name: 'Albums', href: '/admin/albums', icon: Image, permission: 'can_manage_albums' },
  { name: 'Polls', href: '/admin/polls', icon: BarChart3, permission: 'can_manage_polls' },
  { name: 'Advertisements', href: '/admin/advertisements', icon: Megaphone, permission: 'can_manage_advertisements' },
  { name: 'Banners', href: '/admin/banners', icon: Layers, permission: 'can_manage_banners' },
  { name: 'Elections', href: '/admin/elections', icon: Flag, permission: 'can_manage_settings' },
  { name: 'Page Editor', href: '/admin/page-editor', icon: PenSquare, permission: 'can_manage_pages' },
  { name: 'Users', href: '/admin/users', icon: Users, permission: 'can_manage_users' },
  { name: 'Activity Logs', href: '/admin/logs', icon: History, permission: 'can_view_logs' },
  { name: 'Design System', href: '/admin/design-system', icon: Palette },
  { name: 'Settings', href: '/admin/settings', icon: Settings, permission: 'can_manage_settings' },
];

export function AdminLayout({ children, title }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user, hasPermission, isSuperAdmin } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin');
  };

  // Filter nav items based on permissions
  const navItems = allNavItems.filter((item) => {
    if (!item.permission) return true; // No permission required
    if (isSuperAdmin) return true; // Super admin sees all
    return hasPermission(item.permission);
  });

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-sidebar border-b border-sidebar-border z-50 flex items-center justify-between px-4">
        <Link to="/admin/dashboard" className="font-headline text-xl font-bold text-sidebar-primary">
          BBC Admin
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="text-sidebar-foreground"
        >
          {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-64 bg-sidebar text-sidebar-foreground z-40 transform transition-transform duration-300 lg:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border hidden lg:block">
            <Link to="/admin/dashboard" className="font-headline text-2xl font-bold text-sidebar-primary">
              BBC Admin
            </Link>
            {isSuperAdmin && (
              <p className="text-xs text-sidebar-foreground/60 mt-1">Primary Admin</p>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 pt-20 lg:pt-4 overflow-y-auto">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                      location.pathname === item.href
                        ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                        : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-sidebar-border">
            <Link
              to="/"
              className="flex items-center gap-3 px-4 py-3 text-sm text-sidebar-foreground/80 hover:text-sidebar-foreground transition-colors"
            >
              <Home className="h-4 w-4" />
              View Site
            </Link>
            <div className="px-4 py-2 text-sm text-sidebar-foreground/60 truncate">
              {user?.email}
            </div>
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="w-full justify-start gap-3 px-4 text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="lg:ml-64 min-h-screen pt-16 lg:pt-0">
        <div className="p-6">
          {title && <h1 className="font-headline text-3xl font-bold mb-6">{title}</h1>}
          {children}
        </div>
      </main>
    </div>
  );
}
