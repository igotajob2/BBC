import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  FileText, 
  Eye, 
  FolderOpen, 
  TrendingUp, 
  Users, 
  Clock, 
  ArrowUpRight,
  Inbox,
  Activity,
  BarChart3
} from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface Stats {
  totalArticles: number;
  publishedArticles: number;
  totalCategories: number;
  totalViews: number;
  pendingSubmissions: number;
  activePolls: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<Stats>({
    totalArticles: 0,
    publishedArticles: 0,
    totalCategories: 0,
    totalViews: 0,
    pendingSubmissions: 0,
    activePolls: 0,
  });
  const [recentArticles, setRecentArticles] = useState<any[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      // Fetch all articles for stats
      const { data: articles } = await supabase
        .from('articles')
        .select('id, is_published, views');

      // Fetch categories count
      const { count: categoriesCount } = await supabase
        .from('categories')
        .select('*', { count: 'exact', head: true });

      // Fetch pending submissions count
      const { count: pendingCount } = await supabase
        .from('article_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      // Fetch active polls count
      const { count: pollsCount } = await supabase
        .from('polls')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      // Fetch recent articles
      const { data: recent } = await supabase
        .from('articles')
        .select('id, title, slug, is_published, created_at, views, image_url')
        .order('created_at', { ascending: false })
        .limit(5);

      // Fetch recent submissions
      const { data: submissions } = await supabase
        .from('article_submissions')
        .select('id, title, discord_username, status, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      if (articles) {
        setStats({
          totalArticles: articles.length,
          publishedArticles: articles.filter((a) => a.is_published).length,
          totalCategories: categoriesCount || 0,
          totalViews: articles.reduce((sum, a) => sum + (a.views || 0), 0),
          pendingSubmissions: pendingCount || 0,
          activePolls: pollsCount || 0,
        });
      }

      if (recent) {
        setRecentArticles(recent);
      }

      if (submissions) {
        setRecentSubmissions(submissions);
      }

      setIsLoading(false);
    };

    fetchStats();
  }, []);

  const statCards = [
    { 
      label: 'Total Articles', 
      value: stats.totalArticles, 
      icon: FileText, 
      color: 'bg-gradient-to-br from-primary to-primary/80',
      trend: '+12%',
      href: '/admin/articles'
    },
    { 
      label: 'Published', 
      value: stats.publishedArticles, 
      icon: Eye, 
      color: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
      trend: '+8%',
      href: '/admin/articles'
    },
    { 
      label: 'Categories', 
      value: stats.totalCategories, 
      icon: FolderOpen, 
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      href: '/admin/categories'
    },
    { 
      label: 'Total Views', 
      value: stats.totalViews.toLocaleString(), 
      icon: TrendingUp, 
      color: 'bg-gradient-to-br from-amber-500 to-orange-500',
      trend: '+24%'
    },
  ];

  const quickActions = [
    { label: 'New Article', href: '/admin/articles/new', icon: FileText },
    { label: 'Submissions', href: '/admin/submissions', icon: Inbox, badge: stats.pendingSubmissions },
    { label: 'Polls', href: '/admin/polls', icon: BarChart3, badge: stats.activePolls },
    { label: 'Users', href: '/admin/users', icon: Users },
  ];

  return (
    <AdminGuard>
      <Helmet>
        <title>Dashboard - Washington Post Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <AdminLayout title="Dashboard">
        {isLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="admin-stat-card animate-pulse">
                  <div className="h-10 w-10 bg-muted rounded-xl mb-4" />
                  <div className="h-8 w-24 bg-muted rounded mb-2" />
                  <div className="h-4 w-16 bg-muted rounded" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Welcome Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/90 to-accent p-6 md:p-8 mb-8 text-primary-foreground">
              <div className="relative z-10">
                <h2 className="font-headline text-2xl md:text-3xl font-bold mb-2">
                  Welcome back to WP Admin
                </h2>
                <p className="text-primary-foreground/80 mb-4">
                  Manage your news content, track performance, and engage with your audience.
                </p>
                <div className="flex flex-wrap gap-3">
                  {quickActions.map((action) => (
                    <Link key={action.label} to={action.href}>
                      <Button 
                        variant="secondary" 
                        size="sm" 
                        className="bg-white/20 hover:bg-white/30 text-white border-white/20 backdrop-blur-sm relative"
                      >
                        <action.icon className="h-4 w-4 mr-2" />
                        {action.label}
                        {action.badge && action.badge > 0 && (
                          <span className="absolute -top-2 -right-2 bg-breaking text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                            {action.badge}
                          </span>
                        )}
                      </Button>
                    </Link>
                  ))}
                </div>
              </div>
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-1/2 w-32 h-32 bg-accent/30 rounded-full blur-2xl" />
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
              {statCards.map((stat) => (
                <Link 
                  key={stat.label} 
                  to={stat.href || '#'} 
                  className="admin-stat-card group hover-lift"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center shadow-lg',
                      stat.color
                    )}>
                      <stat.icon className="h-6 w-6 text-white" />
                    </div>
                    {stat.trend && (
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                        <TrendingUp className="h-3 w-3" />
                        {stat.trend}
                      </span>
                    )}
                  </div>
                  <div className="font-headline text-3xl font-bold mb-1 group-hover:text-primary transition-colors">
                    {stat.value}
                  </div>
                  <div className="text-muted-foreground text-sm flex items-center gap-1">
                    {stat.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent articles */}
              <div className="lg:col-span-2 admin-card">
                <div className="p-5 border-b border-border flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <h2 className="font-headline text-lg font-bold">Recent Articles</h2>
                  </div>
                  <Link to="/admin/articles">
                    <Button variant="ghost" size="sm" className="text-primary">
                      View All
                      <ArrowUpRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </div>
                <div className="divide-y divide-border">
                  {recentArticles.length > 0 ? (
                    recentArticles.map((article) => (
                      <Link 
                        key={article.id} 
                        to={`/admin/articles/${article.id}`}
                        className="p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors"
                      >
                        <div className="shrink-0 w-16 h-12 rounded-lg overflow-hidden bg-muted">
                          {article.image_url ? (
                            <img 
                              src={article.image_url} 
                              alt="" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FileText className="h-5 w-5 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold line-clamp-1">{article.title}</h3>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(article.created_at).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {article.views}
                            </span>
                          </div>
                        </div>
                        <span
                          className={cn(
                            'shrink-0 px-2.5 py-1 text-xs font-semibold rounded-full',
                            article.is_published
                              ? 'bg-emerald-500/10 text-emerald-600'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {article.is_published ? 'Published' : 'Draft'}
                        </span>
                      </Link>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No articles yet</p>
                      <Link to="/admin/articles/new">
                        <Button size="sm" className="mt-3">Create Article</Button>
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Pending Submissions */}
                <div className="admin-card">
                  <div className="p-5 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                        <Inbox className="h-4 w-4 text-amber-500" />
                      </div>
                      <h2 className="font-headline text-lg font-bold">Submissions</h2>
                    </div>
                    {stats.pendingSubmissions > 0 && (
                      <span className="bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        {stats.pendingSubmissions}
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    {recentSubmissions.length > 0 ? (
                      <div className="space-y-3">
                        {recentSubmissions.map((sub) => (
                          <div key={sub.id} className="flex items-center justify-between">
                            <div className="min-w-0">
                              <p className="font-medium text-sm truncate">{sub.title}</p>
                              <p className="text-xs text-muted-foreground">@{sub.discord_username}</p>
                            </div>
                            <span className={cn(
                              'text-xs px-2 py-0.5 rounded-full',
                              sub.status === 'pending' ? 'bg-amber-500/10 text-amber-600' :
                              sub.status === 'approved' ? 'bg-emerald-500/10 text-emerald-600' :
                              'bg-red-500/10 text-red-600'
                            )}>
                              {sub.status}
                            </span>
                          </div>
                        ))}
                        <Link to="/admin/submissions">
                          <Button variant="outline" size="sm" className="w-full mt-2">
                            View All Submissions
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No submissions yet
                      </p>
                    )}
                  </div>
                </div>

                {/* Activity */}
                <div className="admin-card">
                  <div className="p-5 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Activity className="h-4 w-4 text-primary" />
                      </div>
                      <h2 className="font-headline text-lg font-bold">Quick Stats</h2>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Avg. Views/Article</span>
                      <span className="font-semibold">
                        {stats.totalArticles > 0 
                          ? Math.round(stats.totalViews / stats.totalArticles).toLocaleString()
                          : 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Publish Rate</span>
                      <span className="font-semibold">
                        {stats.totalArticles > 0 
                          ? Math.round((stats.publishedArticles / stats.totalArticles) * 100)
                          : 0}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Active Polls</span>
                      <span className="font-semibold">{stats.activePolls}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </AdminLayout>
    </AdminGuard>
  );
};

export default AdminDashboard;
