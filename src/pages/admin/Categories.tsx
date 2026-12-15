import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Pencil, Trash2, Shield, FolderOpen, ChevronRight, Layers, GripVertical } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useAdminLog } from '@/hooks/useAdminLog';
import type { Category } from '@/lib/types';
import { cn } from '@/lib/utils';

// Icon options for categories
const ICON_OPTIONS = [
  { value: 'newspaper', label: 'Newspaper' },
  { value: 'globe', label: 'Globe' },
  { value: 'trending-up', label: 'Trending' },
  { value: 'star', label: 'Star' },
  { value: 'megaphone', label: 'Megaphone' },
  { value: 'users', label: 'Users' },
  { value: 'building', label: 'Building' },
  { value: 'heart', label: 'Heart' },
  { value: 'zap', label: 'Zap' },
  { value: 'flag', label: 'Flag' },
];

// Color options for categories
const COLOR_OPTIONS = [
  { value: 'bg-blue-600', label: 'Blue' },
  { value: 'bg-red-600', label: 'Red' },
  { value: 'bg-green-600', label: 'Green' },
  { value: 'bg-amber-500', label: 'Amber' },
  { value: 'bg-purple-600', label: 'Purple' },
  { value: 'bg-pink-600', label: 'Pink' },
  { value: 'bg-cyan-600', label: 'Cyan' },
  { value: 'bg-orange-500', label: 'Orange' },
  { value: 'bg-emerald-500', label: 'Emerald' },
  { value: 'bg-indigo-600', label: 'Indigo' },
];

const AdminCategories = () => {
  const { toast } = useToast();
  const { hasPermission } = useAuth();
  const { logAction } = useAdminLog();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    parent_id: '',
    icon: '',
    color: '',
    display_order: 0,
  });

  const canManageCategories = hasPermission('can_manage_categories');

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('display_order')
      .order('name');

    if (data) {
      // Organize into parent-child structure
      const categoryMap = new Map<string, Category>();
      const rootCategories: Category[] = [];

      data.forEach((cat: any) => {
        categoryMap.set(cat.id, { ...cat, children: [] });
      });

      data.forEach((cat: any) => {
        const category = categoryMap.get(cat.id)!;
        if (cat.parent_id && categoryMap.has(cat.parent_id)) {
          const parent = categoryMap.get(cat.parent_id)!;
          parent.children = parent.children || [];
          parent.children.push(category);
        } else {
          rootCategories.push(category);
        }
      });

      setCategories(rootCategories);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-');
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData((prev) => ({
      ...prev,
      name,
      slug: !editingCategory ? generateSlug(name) : prev.slug,
    }));
  };

  const openNewDialog = (parentId?: string) => {
    setEditingCategory(null);
    setFormData({ 
      name: '', 
      slug: '', 
      description: '', 
      parent_id: parentId || '',
      icon: '',
      color: '',
      display_order: 0,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      parent_id: category.parent_id || '',
      icon: category.icon || '',
      color: category.color || '',
      display_order: category.display_order || 0,
    });
    setIsDialogOpen(true);
  };

  const toggleExpanded = (id: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.slug.trim()) {
      toast({ variant: 'destructive', title: 'Name and slug are required.' });
      return;
    }

    const categoryData = {
      name: formData.name,
      slug: formData.slug,
      description: formData.description || null,
      parent_id: formData.parent_id || null,
      icon: formData.icon || null,
      color: formData.color || null,
      display_order: formData.display_order,
    };

    if (editingCategory) {
      const { error } = await supabase
        .from('categories')
        .update(categoryData)
        .eq('id', editingCategory.id);

      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        await logAction('update_category', 'category', editingCategory.id, { name: formData.name });
        toast({ title: 'Category updated successfully!' });
        setIsDialogOpen(false);
        fetchCategories();
      }
    } else {
      const { data, error } = await supabase.from('categories').insert([categoryData]).select('id').single();

      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        await logAction('create_category', 'category', data?.id, { name: formData.name });
        toast({ title: 'Category created successfully!' });
        setIsDialogOpen(false);
        fetchCategories();
      }
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm('Are you sure you want to delete this category? Sub-categories will become root categories.')) return;

    const { error } = await supabase.from('categories').delete().eq('id', id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      await logAction('delete_category', 'category', id, { name });
      toast({ title: 'Category deleted successfully.' });
      fetchCategories();
    }
  };

  // Get flat list of parent categories for dropdown
  const getAllCategories = (cats: Category[], depth = 0): { category: Category; depth: number }[] => {
    let result: { category: Category; depth: number }[] = [];
    cats.forEach(cat => {
      result.push({ category: cat, depth });
      if (cat.children && cat.children.length > 0) {
        result = result.concat(getAllCategories(cat.children, depth + 1));
      }
    });
    return result;
  };

  const flatCategories = getAllCategories(categories);

  // Render category row with children
  const renderCategory = (category: Category, depth = 0) => {
    const hasChildren = category.children && category.children.length > 0;
    const isExpanded = expandedCategories.has(category.id);

    return (
      <div key={category.id}>
        <div
          className={cn(
            'bg-card rounded-xl shadow-news-sm overflow-hidden transition-all hover:shadow-news-md',
            depth > 0 && 'ml-8 border-l-4 border-primary/30'
          )}
        >
          <div className={cn('h-1.5', category.color || 'bg-primary')} />
          <div className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  {hasChildren && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => toggleExpanded(category.id)}
                    >
                      <ChevronRight className={cn('h-4 w-4 transition-transform', isExpanded && 'rotate-90')} />
                    </Button>
                  )}
                  <h3 className="font-headline text-xl font-bold">{category.name}</h3>
                  {category.parent_id && (
                    <Badge variant="outline" className="text-xs">
                      <Layers className="h-3 w-3 mr-1" />
                      Sub-category
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                  <span className="font-mono bg-muted px-2 py-0.5 rounded">/{category.slug}</span>
                  {category.icon && (
                    <span className="text-xs text-muted-foreground">Icon: {category.icon}</span>
                  )}
                </p>
                {category.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                    {category.description}
                  </p>
                )}
                {hasChildren && (
                  <p className="text-xs text-primary mt-2">
                    {category.children!.length} sub-categor{category.children!.length === 1 ? 'y' : 'ies'}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openNewDialog(category.id)}
                  title="Add sub-category"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Sub
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditDialog(category)}
                >
                  <Pencil className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(category.id, category.name)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Render children if expanded */}
        {hasChildren && isExpanded && (
          <div className="mt-3 space-y-3">
            {category.children!.map(child => renderCategory(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (!canManageCategories) {
    return (
      <AdminGuard>
        <AdminLayout title="Categories">
          <div className="text-center py-12">
            <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to manage categories.</p>
          </div>
        </AdminLayout>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <Helmet>
        <title>Categories - WP Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <AdminLayout title="Categories">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-card rounded-xl p-4 shadow-news-sm">
            <p className="text-sm text-muted-foreground">Total Categories</p>
            <p className="text-2xl font-bold text-primary">{flatCategories.length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 shadow-news-sm">
            <p className="text-sm text-muted-foreground">Root Categories</p>
            <p className="text-2xl font-bold">{categories.length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 shadow-news-sm">
            <p className="text-sm text-muted-foreground">Sub-Categories</p>
            <p className="text-2xl font-bold">{flatCategories.filter(f => f.category.parent_id).length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 shadow-news-sm">
            <p className="text-sm text-muted-foreground">With Icons</p>
            <p className="text-2xl font-bold">{flatCategories.filter(f => f.category.icon).length}</p>
          </div>
        </div>

        {/* Actions bar */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-muted-foreground text-sm">
            Organize your content with categories and sub-categories
          </p>
          <Button onClick={() => openNewDialog()} className="gap-2">
            <Plus className="h-4 w-4" />
            New Category
          </Button>
        </div>

        {/* Categories list */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-card rounded-xl p-6 animate-pulse">
                <div className="h-6 w-32 bg-muted rounded mb-4" />
                <div className="h-4 bg-muted rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-card rounded-xl p-12 text-center shadow-news-sm">
            <FolderOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-headline text-xl font-bold mb-2">No categories yet</h3>
            <p className="text-muted-foreground mb-6">
              Create your first category to organize articles.
            </p>
            <Button onClick={() => openNewDialog()} size="lg">
              <Plus className="h-5 w-5 mr-2" />
              Create Category
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {categories.map(category => renderCategory(category))}
          </div>
        )}

        {/* Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-headline text-xl">
                {editingCategory ? 'Edit Category' : formData.parent_id ? 'New Sub-Category' : 'New Category'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-2">Name *</label>
                  <Input
                    value={formData.name}
                    onChange={handleNameChange}
                    placeholder="Category name"
                    className="h-11"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Slug *</label>
                  <Input
                    value={formData.slug}
                    onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                    placeholder="category-slug"
                    className="h-11 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Display Order</label>
                  <Input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData((prev) => ({ ...prev, display_order: parseInt(e.target.value) || 0 }))}
                    placeholder="0"
                    className="h-11"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Parent Category</label>
                <Select
                  value={formData.parent_id}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, parent_id: value === 'none' ? '' : value }))}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="None (Root Category)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Root Category)</SelectItem>
                    {flatCategories
                      .filter(f => !editingCategory || f.category.id !== editingCategory.id)
                      .map(({ category, depth }) => (
                        <SelectItem key={category.id} value={category.id}>
                          {'—'.repeat(depth)} {category.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Icon</label>
                  <Select
                    value={formData.icon}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, icon: value === 'none' ? '' : value }))}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select icon" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No icon</SelectItem>
                      {ICON_OPTIONS.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Color</label>
                  <Select
                    value={formData.color}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, color: value === 'none' ? '' : value }))}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select color" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Default</SelectItem>
                      {COLOR_OPTIONS.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div className="flex items-center gap-2">
                            <div className={cn('w-4 h-4 rounded', opt.value)} />
                            {opt.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Category description (optional)"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </AdminLayout>
    </AdminGuard>
  );
};

export default AdminCategories;