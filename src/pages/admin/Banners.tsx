import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Save, Trash2, Eye, EyeOff, Image, Shield } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  link_url: string | null;
  button_text: string | null;
  is_active: boolean;
  display_order: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export default function AdminBanners() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('can_manage_banners');
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<Banner | null>(null);
  const [form, setForm] = useState({
    title: '', subtitle: '', image_url: '', link_url: '', button_text: 'Learn More',
    is_active: true, display_order: 0, starts_at: '', ends_at: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchBanners(); }, []);

  const fetchBanners = async () => {
    const { data } = await supabase
      .from('homepage_banners')
      .select('*')
      .order('display_order');
    if (data) setBanners(data as Banner[]);
    setLoading(false);
  };

  const openNew = () => {
    setSelected(null);
    setForm({ title: '', subtitle: '', image_url: '', link_url: '', button_text: 'Learn More', is_active: true, display_order: banners.length, starts_at: '', ends_at: '' });
    setEditOpen(true);
  };

  const openEdit = (b: Banner) => {
    setSelected(b);
    setForm({
      title: b.title, subtitle: b.subtitle || '', image_url: b.image_url || '',
      link_url: b.link_url || '', button_text: b.button_text || 'Learn More',
      is_active: b.is_active, display_order: b.display_order,
      starts_at: b.starts_at ? b.starts_at.slice(0, 16) : '',
      ends_at: b.ends_at ? b.ends_at.slice(0, 16) : '',
    });
    setEditOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    const payload = {
      title: form.title, subtitle: form.subtitle || null, image_url: form.image_url || null,
      link_url: form.link_url || null, button_text: form.button_text || null,
      is_active: form.is_active, display_order: form.display_order,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
    };

    const { error } = selected
      ? await supabase.from('homepage_banners').update(payload).eq('id', selected.id)
      : await supabase.from('homepage_banners').insert(payload);

    if (error) toast.error(error.message);
    else { toast.success(selected ? 'Banner updated' : 'Banner created'); setEditOpen(false); fetchBanners(); }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!selected) return;
    const { error } = await supabase.from('homepage_banners').delete().eq('id', selected.id);
    if (error) toast.error(error.message);
    else { toast.success('Banner deleted'); setDeleteOpen(false); setSelected(null); fetchBanners(); }
  };

  const toggleActive = async (b: Banner) => {
    await supabase.from('homepage_banners').update({ is_active: !b.is_active }).eq('id', b.id);
    fetchBanners();
  };

  if (!canManage) {
    return (
      <AdminGuard>
        <AdminLayout title="Homepage Banners">
          <div className="text-center py-12">
            <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to manage banners.</p>
          </div>
        </AdminLayout>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <Helmet><title>Homepage Banners - BBC Admin</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <AdminLayout title="Homepage Banners">
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-muted-foreground">Manage promotional banners shown on the homepage.</p>
            <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />New Banner</Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
          ) : banners.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">No banners yet. Create one to get started.</CardContent></Card>
          ) : (
            <div className="grid gap-4">
              {banners.map(b => (
                <Card key={b.id} className={!b.is_active ? 'opacity-60' : ''}>
                  <CardContent className="flex items-center gap-4 py-4">
                    {b.image_url ? (
                      <img src={b.image_url} alt={b.title} className="w-20 h-14 object-cover rounded" />
                    ) : (
                      <div className="w-20 h-14 bg-muted rounded flex items-center justify-center"><Image className="h-6 w-6 text-muted-foreground" /></div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{b.title}</h3>
                      {b.subtitle && <p className="text-sm text-muted-foreground truncate">{b.subtitle}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" onClick={() => toggleActive(b)}>
                        {b.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(b)}>Edit</Button>
                      <Button variant="ghost" size="icon" onClick={() => { setSelected(b); setDeleteOpen(true); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>{selected ? 'Edit Banner' : 'New Banner'}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
              <div><Label>Subtitle</Label><Input value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} /></div>
              <div><Label>Image URL</Label><Input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Link URL</Label><Input value={form.link_url} onChange={e => setForm({ ...form, link_url: e.target.value })} /></div>
                <div><Label>Button Text</Label><Input value={form.button_text} onChange={e => setForm({ ...form, button_text: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Starts At</Label><Input type="datetime-local" value={form.starts_at} onChange={e => setForm({ ...form, starts_at: e.target.value })} /></div>
                <div><Label>Ends At</Label><Input type="datetime-local" value={form.ends_at} onChange={e => setForm({ ...form, ends_at: e.target.value })} /></div>
              </div>
              <div className="flex items-center gap-2"><Switch checked={form.is_active} onCheckedChange={v => setForm({ ...form, is_active: v })} /><Label>Active</Label></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}><Save className="h-4 w-4 mr-2" />{saving ? 'Saving...' : 'Save'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Delete Banner</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </AdminLayout>
    </AdminGuard>
  );
}
