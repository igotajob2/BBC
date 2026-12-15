import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Save, Image, X, Plus, Trash2, Video, Paperclip, GripVertical } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAdminLog } from '@/hooks/useAdminLog';
import type { Category, BodySection } from '@/lib/types';
import type { Json } from '@/integrations/supabase/types';

interface FormData {
  title: string;
  slug: string;
  excerpt: string;
  body_sections: BodySection[];
  footer: string;
  image_url: string;
  video_url: string;
  attachments: string[];
  category_id: string;
  author_name: string;
  is_published: boolean;
  is_breaking: boolean;
  is_featured: boolean;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

const ArticleEditor = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { logAction } = useAdminLog();

  const isNew = !id || id === 'new';

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string>('');
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);

  const [formData, setFormData] = useState<FormData>({
    title: '',
    slug: '',
    excerpt: '',
    body_sections: [{ id: generateId(), title: '', content: '' }],
    footer: '',
    image_url: '',
    video_url: '',
    attachments: [],
    category_id: '',
    author_name: 'BBC Staff',
    is_published: false,
    is_breaking: false,
    is_featured: false,
  });

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase.from('categories').select('*').order('name');
      if (data) setCategories(data as Category[]);
    };

    const fetchArticle = async () => {
      if (!isNew && id) {
        const { data } = await supabase
          .from('articles')
          .select('*')
          .eq('id', id)
          .single();

        if (data) {
          // Parse body_sections from JSON
          let bodySections: BodySection[] = [{ id: generateId(), title: '', content: '' }];
          const rawSections = data.body_sections as unknown;
          if (rawSections && Array.isArray(rawSections)) {
            bodySections = (rawSections as Array<Record<string, unknown>>).map((s) => ({
              id: (s.id as string) || generateId(),
              title: (s.title as string) || '',
              content: (s.content as string) || '',
            }));
          } else if (data.content) {
            // Migrate old content to new format
            bodySections = [{ id: generateId(), title: '', content: data.content }];
          }

          setFormData({
            title: data.title,
            slug: data.slug,
            excerpt: data.excerpt || '',
            body_sections: bodySections.length > 0 ? bodySections : [{ id: generateId(), title: '', content: '' }],
            footer: data.footer || '',
            image_url: data.image_url || '',
            video_url: data.video_url || '',
            attachments: data.attachments || [],
            category_id: data.category_id || '',
            author_name: data.author_name || 'BBC Staff',
            is_published: data.is_published,
            is_breaking: data.is_breaking,
            is_featured: data.is_featured,
          });
          if (data.image_url) {
            setImagePreview(data.image_url);
          }
          if (data.video_url) {
            setVideoPreview(data.video_url);
          }
        }
        setIsLoading(false);
      }
    };

    fetchCategories();
    fetchArticle();
  }, [id, isNew]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 100);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData((prev) => ({
      ...prev,
      title,
      slug: isNew ? generateSlug(title) : prev.slug,
    }));
  };

  // Body Sections
  const addBodySection = () => {
    setFormData((prev) => ({
      ...prev,
      body_sections: [...prev.body_sections, { id: generateId(), title: '', content: '' }],
    }));
  };

  const removeBodySection = (index: number) => {
    if (formData.body_sections.length <= 1) return;
    setFormData((prev) => ({
      ...prev,
      body_sections: prev.body_sections.filter((_, i) => i !== index),
    }));
  };

  const updateBodySection = (index: number, field: 'title' | 'content', value: string) => {
    setFormData((prev) => ({
      ...prev,
      body_sections: prev.body_sections.map((section, i) =>
        i === index ? { ...section, [field]: value } : section
      ),
    }));
  };

  // Image handling
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setFormData((prev) => ({ ...prev, image_url: '' }));
  };

  // Video handling
  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
    }
  };

  const removeVideo = () => {
    setVideoFile(null);
    setVideoPreview('');
    setFormData((prev) => ({ ...prev, video_url: '' }));
  };

  // Attachments handling
  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setAttachmentFiles((prev) => [...prev, ...Array.from(files)]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachmentFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingAttachment = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const uploadFile = async (file: File, folder: string): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

    const { error } = await supabase.storage.from('articles').upload(fileName, file);

    if (error) {
      console.error('Upload error:', error);
      return null;
    }

    const { data: { publicUrl } } = supabase.storage.from('articles').getPublicUrl(fileName);
    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast({ variant: 'destructive', title: 'Title is required.' });
      return;
    }

    const hasContent = formData.body_sections.some((s) => s.content.trim());
    if (!hasContent) {
      toast({ variant: 'destructive', title: 'At least one body section with content is required.' });
      return;
    }

    setIsSaving(true);

    // Upload image if needed
    let imageUrl = formData.image_url;
    if (imageFile) {
      const uploadedUrl = await uploadFile(imageFile, 'images');
      if (uploadedUrl) imageUrl = uploadedUrl;
    }

    // Upload video if needed
    let videoUrl = formData.video_url;
    if (videoFile) {
      const uploadedUrl = await uploadFile(videoFile, 'videos');
      if (uploadedUrl) videoUrl = uploadedUrl;
    }

    // Upload new attachments
    const newAttachmentUrls: string[] = [];
    for (const file of attachmentFiles) {
      const uploadedUrl = await uploadFile(file, 'attachments');
      if (uploadedUrl) newAttachmentUrls.push(uploadedUrl);
    }

    // Combine content from all body sections for backward compatibility
    const combinedContent = formData.body_sections
      .map((s) => s.content)
      .filter(Boolean)
      .join('\n\n');

    const articleData = {
      title: formData.title,
      slug: formData.slug,
      excerpt: formData.excerpt || null,
      content: combinedContent,
      body_sections: JSON.parse(JSON.stringify(formData.body_sections)) as Json,
      footer: formData.footer || null,
      image_url: imageUrl || null,
      video_url: videoUrl || null,
      attachments: [...formData.attachments, ...newAttachmentUrls],
      category_id: formData.category_id || null,
      author_name: formData.author_name,
      is_published: formData.is_published,
      is_breaking: formData.is_breaking,
      is_featured: formData.is_featured,
      published_at: formData.is_published ? new Date().toISOString() : null,
    };

    if (isNew) {
      const { data, error } = await supabase.from('articles').insert([articleData]).select('id').single();

      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        await logAction('create_article', 'article', data?.id, { title: formData.title });
        toast({ title: 'Article created successfully!' });
        navigate('/admin/articles');
      }
    } else {
      const { error } = await supabase.from('articles').update(articleData).eq('id', id);

      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        await logAction('update_article', 'article', id, { title: formData.title });
        toast({ title: 'Article updated successfully!' });
        navigate('/admin/articles');
      }
    }

    setIsSaving(false);
  };

  if (isLoading) {
    return (
      <AdminGuard>
        <AdminLayout title="Loading...">
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        </AdminLayout>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <Helmet>
        <title>{isNew ? 'New Article' : 'Edit Article'} - BBC Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <AdminLayout title={isNew ? 'New Article' : 'Edit Article'}>
        <form onSubmit={handleSubmit}>
          {/* Top bar */}
          <div className="flex items-center justify-between mb-6">
            <Button type="button" variant="ghost" onClick={() => navigate('/admin/articles')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Articles
            </Button>
            <Button type="submit" disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Article'}
            </Button>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Title & Slug */}
              <div className="bg-card rounded-lg p-6 shadow-news-sm">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Title *</label>
                    <Input
                      value={formData.title}
                      onChange={handleTitleChange}
                      placeholder="Article title..."
                      className="text-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Slug</label>
                    <Input
                      value={formData.slug}
                      onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                      placeholder="article-slug"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Summary / Excerpt</label>
                    <Textarea
                      value={formData.excerpt}
                      onChange={(e) => setFormData((prev) => ({ ...prev, excerpt: e.target.value }))}
                      placeholder="Brief summary of the article..."
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {/* Body Sections */}
              <div className="bg-card rounded-lg p-6 shadow-news-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-headline text-lg font-bold">Body Sections</h3>
                  <Button type="button" variant="outline" size="sm" onClick={addBodySection}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Section
                  </Button>
                </div>

                <div className="space-y-6">
                  {formData.body_sections.map((section, index) => (
                    <div key={section.id} className="border border-border rounded-lg p-4 relative">
                      <div className="flex items-center gap-2 mb-3">
                        <GripVertical className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">
                          Section {index + 1}
                        </span>
                        {formData.body_sections.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="ml-auto h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => removeBodySection(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      <div className="space-y-3">
                        <Input
                          value={section.title || ''}
                          onChange={(e) => updateBodySection(index, 'title', e.target.value)}
                          placeholder="Section heading (optional)"
                          className="text-sm"
                        />
                        <Textarea
                          value={section.content}
                          onChange={(e) => updateBodySection(index, 'content', e.target.value)}
                          placeholder="Write your content here..."
                          rows={6}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="bg-card rounded-lg p-6 shadow-news-sm">
                <h3 className="font-headline text-lg font-bold mb-4">Footer</h3>
                <Textarea
                  value={formData.footer}
                  onChange={(e) => setFormData((prev) => ({ ...prev, footer: e.target.value }))}
                  placeholder="Article footer (credits, additional notes, etc.)..."
                  rows={3}
                />
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Featured Image */}
              <div className="bg-card rounded-lg p-6 shadow-news-sm">
                <h3 className="font-headline text-lg font-bold mb-4 flex items-center gap-2">
                  <Image className="h-5 w-5" />
                  Featured Photo
                </h3>
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full aspect-video object-cover rounded-lg"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={removeImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center aspect-video border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                    <Image className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Click to upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </label>
                )}
              </div>

              {/* Video */}
              <div className="bg-card rounded-lg p-6 shadow-news-sm">
                <h3 className="font-headline text-lg font-bold mb-4 flex items-center gap-2">
                  <Video className="h-5 w-5" />
                  Video
                </h3>
                {videoPreview ? (
                  <div className="relative">
                    <video
                      src={videoPreview}
                      className="w-full aspect-video object-cover rounded-lg"
                      controls
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={removeVideo}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center aspect-video border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                    <Video className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Click to upload video</span>
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={handleVideoChange}
                    />
                  </label>
                )}
              </div>

              {/* Attachments */}
              <div className="bg-card rounded-lg p-6 shadow-news-sm">
                <h3 className="font-headline text-lg font-bold mb-4 flex items-center gap-2">
                  <Paperclip className="h-5 w-5" />
                  Attachments
                </h3>

                {/* Existing attachments */}
                {formData.attachments.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {formData.attachments.map((url, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded text-sm">
                        <Paperclip className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="truncate flex-1">{url.split('/').pop()}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => removeExistingAttachment(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* New attachments */}
                {attachmentFiles.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {attachmentFiles.map((file, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-primary/10 rounded text-sm">
                        <Paperclip className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate flex-1">{file.name}</span>
                        <span className="text-xs text-muted-foreground">New</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => removeAttachment(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                  <Plus className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Add attachments</span>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleAttachmentChange}
                  />
                </label>
              </div>

              {/* Settings */}
              <div className="bg-card rounded-lg p-6 shadow-news-sm">
                <h3 className="font-headline text-lg font-bold mb-4">Settings</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Category</label>
                    <select
                      value={formData.category_id}
                      onChange={(e) => setFormData((prev) => ({ ...prev, category_id: e.target.value }))}
                      className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Author</label>
                    <Input
                      value={formData.author_name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, author_name: e.target.value }))}
                      placeholder="Author name"
                    />
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <label className="text-sm font-medium">Published</label>
                    <Switch
                      checked={formData.is_published}
                      onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_published: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <label className="text-sm font-medium">Featured</label>
                    <Switch
                      checked={formData.is_featured}
                      onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_featured: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <label className="text-sm font-medium">Breaking News</label>
                    <Switch
                      checked={formData.is_breaking}
                      onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_breaking: checked }))}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </AdminLayout>
    </AdminGuard>
  );
};

export default ArticleEditor;
