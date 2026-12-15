import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Save, Plus, Trash2, FileText, GripVertical } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

interface PageData {
  page_key: string;
  title: string;
  content: Record<string, unknown>;
}

export default function PageEditor() {
  const [pages, setPages] = useState<PageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    const { data, error } = await supabase
      .from('editable_pages')
      .select('page_key, title, content')
      .in('page_key', ['about', 'contact', 'careers', 'header', 'footer']);

    if (data) setPages(data as PageData[]);
    if (error) toast.error('Failed to load pages');
    setLoading(false);
  };

  const getPage = (key: string) => pages.find(p => p.page_key === key);

  const updatePageContent = (pageKey: string, field: string, value: unknown) => {
    setPages(prev => prev.map(p =>
      p.page_key === pageKey
        ? { ...p, content: { ...p.content, [field]: value } }
        : p
    ));
  };

  const updateArrayItem = (pageKey: string, field: string, index: number, value: unknown) => {
    const page = getPage(pageKey);
    if (!page) return;
    const arr = [...(page.content[field] as unknown[] || [])];
    arr[index] = value;
    updatePageContent(pageKey, field, arr);
  };

  const addArrayItem = (pageKey: string, field: string, template: unknown) => {
    const page = getPage(pageKey);
    if (!page) return;
    const arr = [...(page.content[field] as unknown[] || []), template];
    updatePageContent(pageKey, field, arr);
  };

  const removeArrayItem = (pageKey: string, field: string, index: number) => {
    const page = getPage(pageKey);
    if (!page) return;
    const arr = (page.content[field] as unknown[] || []).filter((_, i) => i !== index);
    updatePageContent(pageKey, field, arr);
  };

  const savePage = async (pageKey: string) => {
    const page = getPage(pageKey);
    if (!page) return;
    setSaving(true);
    const { error } = await supabase
      .from('editable_pages')
      .update({ content: page.content as unknown as Json, updated_at: new Date().toISOString() })
      .eq('page_key', pageKey);

    if (error) toast.error('Failed to save');
    else toast.success(`${page.title} saved!`);
    setSaving(false);
  };

  if (loading) {
    return (
      <AdminGuard><AdminLayout title="Page Editor">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </AdminLayout></AdminGuard>
    );
  }

  const aboutPage = getPage('about');
  const contactPage = getPage('contact');
  const careersPage = getPage('careers');
  const headerPage = getPage('header');
  const footerPage = getPage('footer');

  return (
    <AdminGuard>
      <Helmet>
        <title>Page Editor - BBC Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <AdminLayout title="Page Editor">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 flex-wrap">
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="careers">Careers</TabsTrigger>
            <TabsTrigger value="header">Header Nav</TabsTrigger>
            <TabsTrigger value="footer">Footer</TabsTrigger>
          </TabsList>

          {/* ABOUT PAGE */}
          <TabsContent value="about">
            {aboutPage && (
              <div className="space-y-6 max-w-3xl">
                <Card>
                  <CardHeader><CardTitle>Hero Section</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div><Label>Hero Title</Label><Input value={(aboutPage.content.heroTitle as string) || ''} onChange={e => updatePageContent('about', 'heroTitle', e.target.value)} /></div>
                    <div><Label>Hero Description</Label><Textarea rows={3} value={(aboutPage.content.heroDescription as string) || ''} onChange={e => updatePageContent('about', 'heroDescription', e.target.value)} /></div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Our Story</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div><Label>Story Title</Label><Input value={(aboutPage.content.storyTitle as string) || ''} onChange={e => updatePageContent('about', 'storyTitle', e.target.value)} /></div>
                    {((aboutPage.content.storyParagraphs as string[]) || []).map((p, i) => (
                      <div key={i} className="flex gap-2">
                        <Textarea rows={2} value={p} onChange={e => updateArrayItem('about', 'storyParagraphs', i, e.target.value)} />
                        <Button variant="ghost" size="icon" onClick={() => removeArrayItem('about', 'storyParagraphs', i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('about', 'storyParagraphs', '')}><Plus className="h-4 w-4 mr-1" />Add Paragraph</Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Stats</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {((aboutPage.content.stats as { label: string; value: string }[]) || []).map((stat, i) => (
                      <div key={i} className="flex gap-2 items-end">
                        <div className="flex-1"><Label>Value</Label><Input value={stat.value} onChange={e => updateArrayItem('about', 'stats', i, { ...stat, value: e.target.value })} /></div>
                        <div className="flex-1"><Label>Label</Label><Input value={stat.label} onChange={e => updateArrayItem('about', 'stats', i, { ...stat, label: e.target.value })} /></div>
                        <Button variant="ghost" size="icon" onClick={() => removeArrayItem('about', 'stats', i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('about', 'stats', { label: '', value: '' })}><Plus className="h-4 w-4 mr-1" />Add Stat</Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Core Values</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {((aboutPage.content.values as { title: string; description: string }[]) || []).map((v, i) => (
                      <div key={i} className="flex gap-2 items-end">
                        <div className="flex-1"><Label>Title</Label><Input value={v.title} onChange={e => updateArrayItem('about', 'values', i, { ...v, title: e.target.value })} /></div>
                        <div className="flex-1"><Label>Description</Label><Input value={v.description} onChange={e => updateArrayItem('about', 'values', i, { ...v, description: e.target.value })} /></div>
                        <Button variant="ghost" size="icon" onClick={() => removeArrayItem('about', 'values', i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('about', 'values', { title: '', description: '' })}><Plus className="h-4 w-4 mr-1" />Add Value</Button>
                  </CardContent>
                </Card>
                <Button onClick={() => savePage('about')} disabled={saving}><Save className="h-4 w-4 mr-2" />{saving ? 'Saving...' : 'Save About Page'}</Button>
              </div>
            )}
          </TabsContent>

          {/* CONTACT PAGE */}
          <TabsContent value="contact">
            {contactPage && (
              <div className="space-y-6 max-w-3xl">
                <Card>
                  <CardHeader><CardTitle>Contact Page</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div><Label>Hero Title</Label><Input value={(contactPage.content.heroTitle as string) || ''} onChange={e => updatePageContent('contact', 'heroTitle', e.target.value)} /></div>
                    <div><Label>Hero Description</Label><Textarea rows={2} value={(contactPage.content.heroDescription as string) || ''} onChange={e => updatePageContent('contact', 'heroDescription', e.target.value)} /></div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Contact Information</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {((contactPage.content.contactInfo as { label: string; value: string; href?: string }[]) || []).map((info, i) => (
                      <div key={i} className="grid grid-cols-3 gap-2 items-end">
                        <div><Label>Label</Label><Input value={info.label} onChange={e => updateArrayItem('contact', 'contactInfo', i, { ...info, label: e.target.value })} /></div>
                        <div><Label>Value</Label><Input value={info.value} onChange={e => updateArrayItem('contact', 'contactInfo', i, { ...info, value: e.target.value })} /></div>
                        <div className="flex gap-1">
                          <div className="flex-1"><Label>Link (optional)</Label><Input value={info.href || ''} onChange={e => updateArrayItem('contact', 'contactInfo', i, { ...info, href: e.target.value })} /></div>
                          <Button variant="ghost" size="icon" className="mt-5" onClick={() => removeArrayItem('contact', 'contactInfo', i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('contact', 'contactInfo', { label: '', value: '', href: '' })}><Plus className="h-4 w-4 mr-1" />Add</Button>
                  </CardContent>
                </Card>
                <Button onClick={() => savePage('contact')} disabled={saving}><Save className="h-4 w-4 mr-2" />{saving ? 'Saving...' : 'Save Contact Page'}</Button>
              </div>
            )}
          </TabsContent>

          {/* CAREERS PAGE */}
          <TabsContent value="careers">
            {careersPage && (
              <div className="space-y-6 max-w-3xl">
                <Card>
                  <CardHeader><CardTitle>Hero</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div><Label>Title</Label><Input value={(careersPage.content.heroTitle as string) || ''} onChange={e => updatePageContent('careers', 'heroTitle', e.target.value)} /></div>
                    <div><Label>Description</Label><Textarea rows={2} value={(careersPage.content.heroDescription as string) || ''} onChange={e => updatePageContent('careers', 'heroDescription', e.target.value)} /></div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Benefits</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {((careersPage.content.benefits as { title: string; description: string }[]) || []).map((b, i) => (
                      <div key={i} className="flex gap-2 items-end">
                        <div className="flex-1"><Label>Title</Label><Input value={b.title} onChange={e => updateArrayItem('careers', 'benefits', i, { ...b, title: e.target.value })} /></div>
                        <div className="flex-1"><Label>Description</Label><Input value={b.description} onChange={e => updateArrayItem('careers', 'benefits', i, { ...b, description: e.target.value })} /></div>
                        <Button variant="ghost" size="icon" onClick={() => removeArrayItem('careers', 'benefits', i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('careers', 'benefits', { title: '', description: '' })}><Plus className="h-4 w-4 mr-1" />Add</Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Job Openings</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {((careersPage.content.jobs as { title: string; location: string; type: string; department: string; description: string }[]) || []).map((job, i) => (
                      <div key={i} className="border rounded-lg p-4 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div><Label>Title</Label><Input value={job.title} onChange={e => updateArrayItem('careers', 'jobs', i, { ...job, title: e.target.value })} /></div>
                          <div><Label>Location</Label><Input value={job.location} onChange={e => updateArrayItem('careers', 'jobs', i, { ...job, location: e.target.value })} /></div>
                          <div><Label>Type</Label><Input value={job.type} onChange={e => updateArrayItem('careers', 'jobs', i, { ...job, type: e.target.value })} /></div>
                          <div><Label>Department</Label><Input value={job.department} onChange={e => updateArrayItem('careers', 'jobs', i, { ...job, department: e.target.value })} /></div>
                        </div>
                        <div><Label>Description</Label><Input value={job.description} onChange={e => updateArrayItem('careers', 'jobs', i, { ...job, description: e.target.value })} /></div>
                        <Button variant="ghost" size="sm" onClick={() => removeArrayItem('careers', 'jobs', i)}><Trash2 className="h-4 w-4 mr-1 text-destructive" />Remove</Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('careers', 'jobs', { title: '', location: '', type: 'Full-time', department: '', description: '' })}><Plus className="h-4 w-4 mr-1" />Add Job</Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>CTA Section</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div><Label>CTA Title</Label><Input value={(careersPage.content.ctaTitle as string) || ''} onChange={e => updatePageContent('careers', 'ctaTitle', e.target.value)} /></div>
                    <div><Label>CTA Description</Label><Textarea rows={2} value={(careersPage.content.ctaDescription as string) || ''} onChange={e => updatePageContent('careers', 'ctaDescription', e.target.value)} /></div>
                  </CardContent>
                </Card>
                <Button onClick={() => savePage('careers')} disabled={saving}><Save className="h-4 w-4 mr-2" />{saving ? 'Saving...' : 'Save Careers Page'}</Button>
              </div>
            )}
          </TabsContent>

          {/* HEADER NAV */}
          <TabsContent value="header">
            {headerPage && (
              <div className="space-y-6 max-w-3xl">
                <Card>
                  <CardHeader><CardTitle>Navigation Links</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {((headerPage.content.navigationLinks as { name: string; href: string }[]) || []).map((link, i) => (
                      <div key={i} className="flex gap-2 items-end">
                        <div className="flex-1"><Label>Name</Label><Input value={link.name} onChange={e => updateArrayItem('header', 'navigationLinks', i, { ...link, name: e.target.value })} /></div>
                        <div className="flex-1"><Label>URL</Label><Input value={link.href} onChange={e => updateArrayItem('header', 'navigationLinks', i, { ...link, href: e.target.value })} /></div>
                        <Button variant="ghost" size="icon" onClick={() => removeArrayItem('header', 'navigationLinks', i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('header', 'navigationLinks', { name: '', href: '/' })}><Plus className="h-4 w-4 mr-1" />Add Link</Button>
                  </CardContent>
                </Card>
                <Button onClick={() => savePage('header')} disabled={saving}><Save className="h-4 w-4 mr-2" />{saving ? 'Saving...' : 'Save Header'}</Button>
              </div>
            )}
          </TabsContent>

          {/* FOOTER */}
          <TabsContent value="footer">
            {footerPage && (
              <div className="space-y-6 max-w-3xl">
                <Card>
                  <CardHeader><CardTitle>Footer Content</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div><Label>Tagline</Label><Input value={(footerPage.content.tagline as string) || ''} onChange={e => updatePageContent('footer', 'tagline', e.target.value)} /></div>
                    <div><Label>Copyright Text</Label><Input value={(footerPage.content.copyrightText as string) || ''} onChange={e => updatePageContent('footer', 'copyrightText', e.target.value)} /></div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Company Links</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {((footerPage.content.companyLinks as { name: string; href: string }[]) || []).map((link, i) => (
                      <div key={i} className="flex gap-2 items-end">
                        <div className="flex-1"><Label>Name</Label><Input value={link.name} onChange={e => updateArrayItem('footer', 'companyLinks', i, { ...link, name: e.target.value })} /></div>
                        <div className="flex-1"><Label>URL</Label><Input value={link.href} onChange={e => updateArrayItem('footer', 'companyLinks', i, { ...link, href: e.target.value })} /></div>
                        <Button variant="ghost" size="icon" onClick={() => removeArrayItem('footer', 'companyLinks', i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('footer', 'companyLinks', { name: '', href: '/' })}><Plus className="h-4 w-4 mr-1" />Add</Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Social Links</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {((footerPage.content.socialLinks as { name: string; href: string }[]) || []).map((link, i) => (
                      <div key={i} className="flex gap-2 items-end">
                        <div className="flex-1"><Label>Platform</Label><Input value={link.name} onChange={e => updateArrayItem('footer', 'socialLinks', i, { ...link, name: e.target.value })} /></div>
                        <div className="flex-1"><Label>URL</Label><Input value={link.href} onChange={e => updateArrayItem('footer', 'socialLinks', i, { ...link, href: e.target.value })} /></div>
                        <Button variant="ghost" size="icon" onClick={() => removeArrayItem('footer', 'socialLinks', i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('footer', 'socialLinks', { name: '', href: '#' })}><Plus className="h-4 w-4 mr-1" />Add</Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Legal Links</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {((footerPage.content.legalLinks as { name: string; href: string }[]) || []).map((link, i) => (
                      <div key={i} className="flex gap-2 items-end">
                        <div className="flex-1"><Label>Name</Label><Input value={link.name} onChange={e => updateArrayItem('footer', 'legalLinks', i, { ...link, name: e.target.value })} /></div>
                        <div className="flex-1"><Label>URL</Label><Input value={link.href} onChange={e => updateArrayItem('footer', 'legalLinks', i, { ...link, href: e.target.value })} /></div>
                        <Button variant="ghost" size="icon" onClick={() => removeArrayItem('footer', 'legalLinks', i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => addArrayItem('footer', 'legalLinks', { name: '', href: '/' })}><Plus className="h-4 w-4 mr-1" />Add</Button>
                  </CardContent>
                </Card>
                <Button onClick={() => savePage('footer')} disabled={saving}><Save className="h-4 w-4 mr-2" />{saving ? 'Saving...' : 'Save Footer'}</Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </AdminLayout>
    </AdminGuard>
  );
}
