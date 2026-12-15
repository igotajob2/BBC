import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Plus, Pencil, Trash2, Eye, EyeOff, Star, AlertCircle, Search, Shield } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useAdminLog } from '@/hooks/useAdminLog';
import type { Article, Category } from '@/lib/types';
import { parseArticles } from '@/lib/types';
import { format } from 'date-fns';

const AdminArticles = () => {
  const { toast } = useToast();
  const { hasPermission } = useAuth();
  const { logAction } = useAdminLog();
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const canManageArticles = hasPermission('can_manage_articles');

  const fetchArticles = async () => {
    let query = supabase
      .from('articles')
      .select('*, categories(*)')
      .order('created_at', { ascending: false });

    if (filterCategory) {
      query = query.eq('category_id', filterCategory);
    }

    if (filterStatus === 'published') {
      query = query.eq('is_published', true);
    } else if (filterStatus === 'draft') {
      query = query.eq('is_published', false);
    }

    const { data } = await query;

    if (data) {
      let filtered = parseArticles(data);
      if (searchQuery) {
        filtered = filtered.filter(
          (a) =>
            a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      setArticles(filtered);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase.from('categories').select('*').order('name');
      if (data) setCategories(data as Category[]);
    };

    fetchCategories();
    fetchArticles();
  }, [filterCategory, filterStatus, searchQuery]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    const { error } = await supabase.from('articles').delete().eq('id', id);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete article.',
      });
    } else {
      await logAction('delete_article', 'article', id, { title });
      toast({ title: 'Article deleted successfully.' });
      fetchArticles();
    }
  };

  const togglePublish = async (article: Article) => {
    const newStatus = !article.is_published;
    const { error } = await supabase
      .from('articles')
      .update({
        is_published: newStatus,
        published_at: newStatus ? new Date().toISOString() : null,
      })
      .eq('id', article.id);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update article status.',
      });
    } else {
      await logAction(newStatus ? 'publish_article' : 'unpublish_article', 'article', article.id, { title: article.title });
      toast({
        title: article.is_published ? 'Article unpublished.' : 'Article published!',
      });
      fetchArticles();
    }
  };

  const toggleFeatured = async (article: Article) => {
    const newStatus = !article.is_featured;
    const { error } = await supabase
      .from('articles')
      .update({ is_featured: newStatus })
      .eq('id', article.id);

    if (!error) {
      await logAction(newStatus ? 'feature_article' : 'unfeature_article', 'article', article.id, { title: article.title });
      toast({
        title: article.is_featured ? 'Removed from featured.' : 'Marked as featured!',
      });
      fetchArticles();
    }
  };

  const toggleBreaking = async (article: Article) => {
    const newStatus = !article.is_breaking;
    const { error } = await supabase
      .from('articles')
      .update({ is_breaking: newStatus })
      .eq('id', article.id);

    if (!error) {
      await logAction(newStatus ? 'mark_breaking' : 'unmark_breaking', 'article', article.id, { title: article.title });
      toast({
        title: article.is_breaking ? 'Removed from breaking news.' : 'Marked as breaking news!',
      });
      fetchArticles();
    }
  };

  if (!canManageArticles) {
    return (
      <AdminGuard>
        <AdminLayout title="Articles">
          <div className="text-center py-12">
            <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to manage articles.</p>
          </div>
        </AdminLayout>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <Helmet>
        <title>Articles - BBC Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <AdminLayout title="Articles">
        {/* Actions bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-input rounded-md bg-background"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-input rounded-md bg-background"
          >
            <option value="">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <Link to="/admin/articles/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Article
            </Button>
          </Link>
        </div>

        {/* Articles table */}
        <div className="bg-card rounded-lg shadow-news-sm overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : articles.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-headline text-xl font-bold mb-2">No articles yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first article to get started.
              </p>
              <Link to="/admin/articles/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Article
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Title</th>
                    <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Category</th>
                    <th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Date</th>
                    <th className="text-left px-4 py-3 font-semibold">Status</th>
                    <th className="text-right px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {articles.map((article) => (
                    <tr key={article.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {article.is_breaking && (
                            <AlertCircle className="h-4 w-4 text-breaking shrink-0" />
                          )}
                          {article.is_featured && (
                            <Star className="h-4 w-4 text-featured shrink-0 fill-current" />
                          )}
                          <span className="font-medium line-clamp-1">{article.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-sm text-muted-foreground">
                          {article.categories?.name || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(article.created_at), 'MMM d, yyyy')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded ${
                            article.is_published
                              ? 'bg-category-environment/20 text-category-environment'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {article.is_published ? (
                            <>
                              <Eye className="h-3 w-3" />
                              Published
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3 w-3" />
                              Draft
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => togglePublish(article)}
                            title={article.is_published ? 'Unpublish' : 'Publish'}
                          >
                            {article.is_published ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleFeatured(article)}
                            title={article.is_featured ? 'Remove featured' : 'Mark featured'}
                          >
                            <Star
                              className={`h-4 w-4 ${
                                article.is_featured ? 'text-featured fill-current' : ''
                              }`}
                            />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleBreaking(article)}
                            title={article.is_breaking ? 'Remove breaking' : 'Mark breaking'}
                          >
                            <AlertCircle
                              className={`h-4 w-4 ${article.is_breaking ? 'text-breaking' : ''}`}
                            />
                          </Button>
                          <Link to={`/admin/articles/${article.id}`}>
                            <Button variant="ghost" size="icon">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(article.id, article.title)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </AdminLayout>
    </AdminGuard>
  );
};

const FileText = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

export default AdminArticles;
