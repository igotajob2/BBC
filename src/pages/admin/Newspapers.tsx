import { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Newspaper, Download, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { format } from 'date-fns';
import type { Newspaper as NewspaperType, Article } from '@/lib/types';
import { parseArticles } from '@/lib/types';

const AdminNewspapers = () => {
  const [newspapers, setNewspapers] = useState<NewspaperType[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewNewspaper, setPreviewNewspaper] = useState<NewspaperType | null>(null);
  const [previewArticles, setPreviewArticles] = useState<Article[]>([]);
  const [editingNewspaper, setEditingNewspaper] = useState<NewspaperType | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    headline: '',
    subheadline: '',
    edition_date: format(new Date(), 'yyyy-MM-dd'),
    edition_type: 'standard',
    article_ids: [] as string[],
    is_published: false,
  });
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);

  const fetchNewspapers = async () => {
    const { data, error } = await supabase
      .from('newspapers')
      .select('*')
      .order('edition_date', { ascending: false });

    if (error) {
      toast({ title: 'Error', description: 'Failed to fetch newspapers', variant: 'destructive' });
    } else {
      setNewspapers(data as NewspaperType[]);
    }
    setLoading(false);
  };

  const fetchArticles = async () => {
    const { data } = await supabase
      .from('articles')
      .select('*')
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    if (data) {
      setArticles(parseArticles(data));
    }
  };

  useEffect(() => {
    fetchNewspapers();
    fetchArticles();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      headline: formData.headline || null,
      subheadline: formData.subheadline || null,
    };
    
    if (editingNewspaper) {
      const { error } = await supabase
        .from('newspapers')
        .update(payload)
        .eq('id', editingNewspaper.id);

      if (error) {
        toast({ title: 'Error', description: 'Failed to update', variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Newspaper updated' });
        fetchNewspapers();
        setDialogOpen(false);
        resetForm();
      }
    } else {
      const { error } = await supabase
        .from('newspapers')
        .insert([payload]);

      if (error) {
        toast({ title: 'Error', description: 'Failed to create', variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Newspaper created' });
        fetchNewspapers();
        setDialogOpen(false);
        resetForm();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this newspaper?')) return;
    
    const { error } = await supabase
      .from('newspapers')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to delete', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Newspaper deleted' });
      fetchNewspapers();
    }
  };

  const togglePublished = async (newspaper: NewspaperType) => {
    const { error } = await supabase
      .from('newspapers')
      .update({ is_published: !newspaper.is_published })
      .eq('id', newspaper.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
    } else {
      fetchNewspapers();
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      headline: '',
      subheadline: '',
      edition_date: format(new Date(), 'yyyy-MM-dd'),
      edition_type: 'standard',
      article_ids: [],
      is_published: false,
    });
    setEditingNewspaper(null);
  };

  const openEdit = (newspaper: NewspaperType) => {
    setEditingNewspaper(newspaper);
    setFormData({
      title: newspaper.title,
      headline: newspaper.headline || '',
      subheadline: newspaper.subheadline || '',
      edition_date: newspaper.edition_date,
      edition_type: newspaper.edition_type || 'standard',
      article_ids: newspaper.article_ids,
      is_published: newspaper.is_published,
    });
    setDialogOpen(true);
  };

  const openPreview = async (newspaper: NewspaperType) => {
    const selectedArticles = articles.filter(a => newspaper.article_ids.includes(a.id));
    setPreviewArticles(selectedArticles);
    setPreviewNewspaper(newspaper);
    setPreviewOpen(true);
  };

  const handleDownload = () => {
    if (!printRef.current) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${previewNewspaper?.title || 'The Washington Post'}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Times New Roman', Georgia, serif; max-width: 800px; margin: 0 auto; background: white; color: black; }
            .newspaper { padding: 40px; }
            .header { text-align: center; border-bottom: 4px double #000; padding-bottom: 20px; margin-bottom: 20px; }
            .masthead { font-size: 60px; font-weight: bold; letter-spacing: 2px; margin: 10px 0; }
            .edition-info { display: flex; justify-content: space-between; font-size: 11px; border-top: 1px solid #000; padding-top: 8px; margin-top: 8px; }
            .headline-section { text-align: center; border-bottom: 2px solid #000; padding: 15px 0; margin-bottom: 20px; }
            .main-headline { font-size: 36px; font-weight: bold; line-height: 1.1; margin-bottom: 8px; }
            .subheadline { font-size: 18px; font-style: italic; }
            .content { column-count: 2; column-gap: 30px; column-rule: 1px solid #ccc; }
            .article { break-inside: avoid; margin-bottom: 20px; }
            .article-title { font-size: 18px; font-weight: bold; margin-bottom: 8px; line-height: 1.2; }
            .article-meta { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #666; margin-bottom: 6px; }
            .article-excerpt { font-style: italic; margin-bottom: 8px; font-size: 13px; }
            .article-content { font-size: 12px; line-height: 1.5; text-align: justify; }
            .article-image { width: 100%; margin-bottom: 8px; filter: grayscale(100%); }
            .featured { column-span: all; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 20px; }
            .featured .article-title { font-size: 28px; }
            .featured .article-content { font-size: 14px; }
            .featured .article-content::first-letter { font-size: 48px; font-weight: bold; float: left; margin-right: 8px; line-height: 1; }
            .footer { text-align: center; border-top: 2px solid #000; padding-top: 15px; margin-top: 20px; font-size: 10px; }
            @media print { body { padding: 0; } .newspaper { padding: 20px; } }
          </style>
        </head>
        <body>
          ${printRef.current.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const toggleArticle = (articleId: string) => {
    setFormData(prev => ({
      ...prev,
      article_ids: prev.article_ids.includes(articleId)
        ? prev.article_ids.filter(id => id !== articleId)
        : [...prev.article_ids, articleId],
    }));
  };

  return (
    <AdminGuard>
      <AdminLayout>
        <Helmet>
          <title>Newspapers - WP Admin</title>
        </Helmet>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Newspaper className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Newspapers</h1>
                <p className="text-muted-foreground">Create downloadable newspaper editions</p>
              </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Edition
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingNewspaper ? 'Edit Edition' : 'New Newspaper Edition'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Edition Title</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g., Evening Edition"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="edition_date">Edition Date</Label>
                      <Input
                        id="edition_date"
                        type="date"
                        value={formData.edition_date}
                        onChange={(e) => setFormData({ ...formData, edition_date: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="headline">Main Headline</Label>
                    <Input
                      id="headline"
                      value={formData.headline}
                      onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                      placeholder="Breaking: Major news story..."
                    />
                  </div>
                  <div>
                    <Label htmlFor="subheadline">Subheadline</Label>
                    <Input
                      id="subheadline"
                      value={formData.subheadline}
                      onChange={(e) => setFormData({ ...formData, subheadline: e.target.value })}
                      placeholder="Additional context for the headline..."
                    />
                  </div>
                  <div>
                    <Label htmlFor="edition_type">Edition Type</Label>
                    <Select value={formData.edition_type} onValueChange={(v) => setFormData({ ...formData, edition_type: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="morning">Morning Edition</SelectItem>
                        <SelectItem value="evening">Evening Edition</SelectItem>
                        <SelectItem value="weekend">Weekend Edition</SelectItem>
                        <SelectItem value="special">Special Edition</SelectItem>
                        <SelectItem value="breaking">Breaking News</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Select Articles ({formData.article_ids.length} selected)</Label>
                    <div className="border rounded-lg p-3 max-h-60 overflow-y-auto mt-2 space-y-2">
                      {articles.map((article) => (
                        <div key={article.id} className="flex items-center gap-2">
                          <Checkbox
                            id={article.id}
                            checked={formData.article_ids.includes(article.id)}
                            onCheckedChange={() => toggleArticle(article.id)}
                          />
                          <label htmlFor={article.id} className="text-sm cursor-pointer flex-1">
                            {article.title}
                          </label>
                        </div>
                      ))}
                      {articles.length === 0 && (
                        <p className="text-muted-foreground text-sm">No published articles available</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="is_published"
                      checked={formData.is_published}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                    />
                    <Label htmlFor="is_published">Publish immediately</Label>
                  </div>
                  <Button type="submit" className="w-full">
                    {editingNewspaper ? 'Update' : 'Create'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Articles</TableHead>
                  <TableHead>Published</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">Loading...</TableCell>
                  </TableRow>
                ) : newspapers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No newspaper editions yet
                    </TableCell>
                  </TableRow>
                ) : (
                  newspapers.map((newspaper) => (
                    <TableRow key={newspaper.id}>
                      <TableCell className="font-medium">{newspaper.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">{newspaper.edition_type || 'standard'}</Badge>
                      </TableCell>
                      <TableCell>{format(new Date(newspaper.edition_date), 'MMM d, yyyy')}</TableCell>
                      <TableCell>{newspaper.article_ids.length} articles</TableCell>
                      <TableCell>
                        <Switch
                          checked={newspaper.is_published}
                          onCheckedChange={() => togglePublished(newspaper)}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openPreview(newspaper)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => openEdit(newspaper)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(newspaper.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Preview Dialog with Newspaper HTML Format */}
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Newspaper Preview</span>
                <Button onClick={handleDownload} size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download / Print
                </Button>
              </DialogTitle>
            </DialogHeader>
            
            <div ref={printRef} className="newspaper bg-white text-black">
              <div className="p-8">
                {/* Header */}
                <header className="header text-center border-b-4 border-double border-black pb-4 mb-4">
                  <div className="text-xs tracking-[0.3em] uppercase">
                    {previewNewspaper && format(new Date(previewNewspaper.edition_date), 'EEEE, MMMM d, yyyy')}
                  </div>
                  <h1 className="masthead text-5xl font-bold tracking-wider my-2 font-serif">THE WASHINGTON POST</h1>
                  <div className="text-sm">{previewNewspaper?.title}</div>
                  <div className="edition-info flex justify-between text-xs border-t border-black pt-2 mt-2">
                    <span>VOL. CXXIII No. {Math.floor(Math.random() * 999) + 1}</span>
                    <span>FREE EDITION</span>
                    <span>Since 1851</span>
                  </div>
                </header>

                {/* Headlines */}
                {(previewNewspaper?.headline || previewNewspaper?.subheadline) && (
                  <div className="headline-section text-center border-b-2 border-black pb-4 mb-4">
                    {previewNewspaper?.headline && (
                      <h2 className="main-headline text-3xl font-bold font-serif mb-2">{previewNewspaper.headline}</h2>
                    )}
                    {previewNewspaper?.subheadline && (
                      <p className="subheadline text-lg italic">{previewNewspaper.subheadline}</p>
                    )}
                  </div>
                )}

                {/* Content */}
                <div className="content columns-2 gap-6" style={{ columnRule: '1px solid #ccc' }}>
                  {previewArticles.map((article, index) => (
                    <article 
                      key={article.id} 
                      className={`article break-inside-avoid mb-4 ${index === 0 ? 'featured' : ''}`}
                      style={index === 0 ? { columnSpan: 'all' } : {}}
                    >
                      <h3 className={`article-title font-serif font-bold mb-2 ${index === 0 ? 'text-2xl' : 'text-lg'}`}>
                        {article.title}
                      </h3>
                      {article.image_url && (
                        <img 
                          src={article.image_url} 
                          alt={article.title}
                          className="article-image w-full grayscale mb-2"
                        />
                      )}
                      <p className="article-meta text-xs uppercase tracking-wide text-gray-600 mb-1">
                        By {article.author_name} | {article.published_at && format(new Date(article.published_at), 'MMM d, yyyy')}
                      </p>
                      {article.excerpt && (
                        <p className="article-excerpt italic text-sm mb-2">{article.excerpt}</p>
                      )}
                      <div 
                        className={`article-content text-justify leading-relaxed ${index === 0 ? 'text-sm first-letter:text-4xl first-letter:font-bold first-letter:float-left first-letter:mr-2' : 'text-xs'}`}
                        dangerouslySetInnerHTML={{ 
                          __html: article.content.substring(0, index === 0 ? 600 : 300) + '...' 
                        }}
                      />
                    </article>
                  ))}
                </div>

                {/* Footer */}
                <footer className="footer text-center border-t-2 border-black pt-4 mt-6 text-xs">
                  <p>© {new Date().getFullYear()} The Washington Post. All Rights Reserved.</p>
                </footer>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </AdminLayout>
    </AdminGuard>
  );
};

export default AdminNewspapers;
