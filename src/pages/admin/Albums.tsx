import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Pencil, Trash2, Shield, Images, Eye, EyeOff, Star, Upload, X, GripVertical } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

interface Department {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
}

interface Album {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  department_id: string | null;
  cover_image_url: string | null;
  is_published: boolean;
  is_featured: boolean;
  created_at: string;
  departments?: Department;
}

interface AlbumItem {
  id: string;
  album_id: string;
  title: string | null;
  caption: string | null;
  media_url: string;
  media_type: string;
  display_order: number;
}

const AdminAlbums = () => {
  const { toast } = useToast();
  const { hasPermission } = useAuth();
  const { logAction } = useAdminLog();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [albumItems, setAlbumItems] = useState<AlbumItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dialog states
  const [isDeptDialogOpen, setIsDeptDialogOpen] = useState(false);
  const [isAlbumDialogOpen, setIsAlbumDialogOpen] = useState(false);
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [editingAlbum, setEditingAlbum] = useState<Album | null>(null);
  const [editingItem, setEditingItem] = useState<AlbumItem | null>(null);

  // Form states
  const [deptForm, setDeptForm] = useState({ name: '', slug: '', description: '' });
  const [albumForm, setAlbumForm] = useState({
    title: '',
    slug: '',
    description: '',
    department_id: '',
    cover_image_url: '',
    is_published: false,
    is_featured: false,
  });
  const [itemForm, setItemForm] = useState({
    title: '',
    caption: '',
    media_url: '',
    media_type: 'image',
  });

  const canManage = hasPermission('can_manage_albums');

  const fetchData = async () => {
    const [deptRes, albumRes] = await Promise.all([
      supabase.from('departments').select('*').order('display_order'),
      supabase.from('albums').select('*, departments(*)').order('created_at', { ascending: false }),
    ]);

    if (deptRes.data) setDepartments(deptRes.data);
    if (albumRes.data) setAlbums(albumRes.data as Album[]);
    setIsLoading(false);
  };

  const fetchAlbumItems = async (albumId: string) => {
    const { data } = await supabase
      .from('album_items')
      .select('*')
      .eq('album_id', albumId)
      .order('display_order');
    if (data) setAlbumItems(data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedAlbum) {
      fetchAlbumItems(selectedAlbum.id);
    }
  }, [selectedAlbum]);

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
  };

  // Department handlers
  const openDeptDialog = (dept?: Department) => {
    setEditingDept(dept || null);
    setDeptForm(dept ? { name: dept.name, slug: dept.slug, description: dept.description || '' } : { name: '', slug: '', description: '' });
    setIsDeptDialogOpen(true);
  };

  const handleSaveDept = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...deptForm, description: deptForm.description || null };

    if (editingDept) {
      const { error } = await supabase.from('departments').update(data).eq('id', editingDept.id);
      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        await logAction('update_department', 'department', editingDept.id, data);
        toast({ title: 'Department updated!' });
        setIsDeptDialogOpen(false);
        fetchData();
      }
    } else {
      const { data: newDept, error } = await supabase.from('departments').insert([data]).select('id').single();
      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        await logAction('create_department', 'department', newDept?.id, data);
        toast({ title: 'Department created!' });
        setIsDeptDialogOpen(false);
        fetchData();
      }
    }
  };

  const handleDeleteDept = async (id: string) => {
    if (!confirm('Delete this department? Albums will be unassigned.')) return;
    const { error } = await supabase.from('departments').delete().eq('id', id);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      await logAction('delete_department', 'department', id);
      toast({ title: 'Department deleted!' });
      fetchData();
    }
  };

  // Album handlers
  const openAlbumDialog = (album?: Album) => {
    setEditingAlbum(album || null);
    setAlbumForm(album ? {
      title: album.title,
      slug: album.slug,
      description: album.description || '',
      department_id: album.department_id || '',
      cover_image_url: album.cover_image_url || '',
      is_published: album.is_published,
      is_featured: album.is_featured,
    } : {
      title: '',
      slug: '',
      description: '',
      department_id: '',
      cover_image_url: '',
      is_published: false,
      is_featured: false,
    });
    setIsAlbumDialogOpen(true);
  };

  const handleSaveAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...albumForm,
      description: albumForm.description || null,
      department_id: albumForm.department_id || null,
      cover_image_url: albumForm.cover_image_url || null,
    };

    if (editingAlbum) {
      const { error } = await supabase.from('albums').update(data).eq('id', editingAlbum.id);
      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        await logAction('update_album', 'album', editingAlbum.id, data);
        toast({ title: 'Album updated!' });
        setIsAlbumDialogOpen(false);
        fetchData();
      }
    } else {
      const { data: newAlbum, error } = await supabase.from('albums').insert([data]).select('id').single();
      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        await logAction('create_album', 'album', newAlbum?.id, data);
        toast({ title: 'Album created!' });
        setIsAlbumDialogOpen(false);
        fetchData();
      }
    }
  };

  const handleDeleteAlbum = async (id: string) => {
    if (!confirm('Delete this album and all its items?')) return;
    const { error } = await supabase.from('albums').delete().eq('id', id);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      await logAction('delete_album', 'album', id);
      toast({ title: 'Album deleted!' });
      if (selectedAlbum?.id === id) setSelectedAlbum(null);
      fetchData();
    }
  };

  const handleTogglePublish = async (album: Album) => {
    const { error } = await supabase.from('albums').update({ is_published: !album.is_published }).eq('id', album.id);
    if (!error) {
      await logAction('toggle_publish_album', 'album', album.id, { is_published: !album.is_published });
      fetchData();
    }
  };

  // Item handlers
  const openItemDialog = (item?: AlbumItem) => {
    setEditingItem(item || null);
    setItemForm(item ? {
      title: item.title || '',
      caption: item.caption || '',
      media_url: item.media_url,
      media_type: item.media_type,
    } : {
      title: '',
      caption: '',
      media_url: '',
      media_type: 'image',
    });
    setIsItemDialogOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlbum) return;

    const data = {
      ...itemForm,
      title: itemForm.title || null,
      caption: itemForm.caption || null,
      album_id: selectedAlbum.id,
      display_order: albumItems.length,
    };

    if (editingItem) {
      const { error } = await supabase.from('album_items').update(data).eq('id', editingItem.id);
      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        toast({ title: 'Item updated!' });
        setIsItemDialogOpen(false);
        fetchAlbumItems(selectedAlbum.id);
      }
    } else {
      const { error } = await supabase.from('album_items').insert([data]);
      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      } else {
        toast({ title: 'Item added!' });
        setIsItemDialogOpen(false);
        fetchAlbumItems(selectedAlbum.id);
      }
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    const { error } = await supabase.from('album_items').delete().eq('id', id);
    if (!error && selectedAlbum) {
      fetchAlbumItems(selectedAlbum.id);
    }
  };

  if (!canManage) {
    return (
      <AdminGuard>
        <AdminLayout title="Albums">
          <div className="text-center py-12">
            <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to manage albums.</p>
          </div>
        </AdminLayout>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <Helmet>
        <title>Albums - Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <AdminLayout title="Albums & Departments">
        <Tabs defaultValue="albums">
          <TabsList className="mb-6">
            <TabsTrigger value="albums">Albums</TabsTrigger>
            <TabsTrigger value="departments">Departments</TabsTrigger>
          </TabsList>

          {/* Albums Tab */}
          <TabsContent value="albums">
            <div className="flex justify-between items-center mb-6">
              <p className="text-muted-foreground">Manage photo and video albums</p>
              <Button onClick={() => openAlbumDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                New Album
              </Button>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Albums List */}
              <div className="space-y-4">
                <h3 className="font-headline text-lg font-bold">Albums</h3>
                {albums.length === 0 ? (
                  <div className="bg-card rounded-xl p-8 text-center">
                    <Images className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">No albums yet</p>
                  </div>
                ) : (
                  albums.map((album) => (
                    <div
                      key={album.id}
                      className={`bg-card rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
                        selectedAlbum?.id === album.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setSelectedAlbum(album)}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted shrink-0">
                          {album.cover_image_url ? (
                            <img src={album.cover_image_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Images className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold truncate">{album.title}</h4>
                            {album.is_featured && (
                              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {album.departments?.name || 'No department'}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant={album.is_published ? 'default' : 'secondary'}>
                              {album.is_published ? 'Published' : 'Draft'}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleTogglePublish(album); }}>
                            {album.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); openAlbumDialog(album); }}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={(e) => { e.stopPropagation(); handleDeleteAlbum(album.id); }}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Album Items */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-lg font-bold">
                    {selectedAlbum ? `Items in "${selectedAlbum.title}"` : 'Select an Album'}
                  </h3>
                  {selectedAlbum && (
                    <Button size="sm" onClick={() => openItemDialog()}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Item
                    </Button>
                  )}
                </div>

                {selectedAlbum ? (
                  albumItems.length === 0 ? (
                    <div className="bg-card rounded-xl p-8 text-center">
                      <Upload className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                      <p className="text-muted-foreground mb-4">No items in this album</p>
                      <Button onClick={() => openItemDialog()}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add First Item
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {albumItems.map((item) => (
                        <div key={item.id} className="relative group aspect-square bg-muted rounded-lg overflow-hidden">
                          {item.media_type === 'video' ? (
                            <video src={item.media_url} className="w-full h-full object-cover" muted />
                          ) : (
                            <img src={item.media_url} alt={item.title || ''} className="w-full h-full object-cover" />
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <Button variant="secondary" size="icon" onClick={() => openItemDialog(item)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="destructive" size="icon" onClick={() => handleDeleteItem(item.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  <div className="bg-card rounded-xl p-8 text-center">
                    <Images className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">Select an album to manage its items</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Departments Tab */}
          <TabsContent value="departments">
            <div className="flex justify-between items-center mb-6">
              <p className="text-muted-foreground">Organize albums by department</p>
              <Button onClick={() => openDeptDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                New Department
              </Button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {departments.map((dept) => (
                <div key={dept.id} className="bg-card rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold">{dept.name}</h4>
                      <p className="text-sm text-muted-foreground font-mono">/{dept.slug}</p>
                      {dept.description && (
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{dept.description}</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openDeptDialog(dept)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteDept(dept.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Department Dialog */}
        <Dialog open={isDeptDialogOpen} onOpenChange={setIsDeptDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingDept ? 'Edit Department' : 'New Department'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveDept} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value, slug: editingDept ? deptForm.slug : generateSlug(e.target.value) })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Slug</label>
                <Input
                  value={deptForm.slug}
                  onChange={(e) => setDeptForm({ ...deptForm, slug: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDeptDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Album Dialog */}
        <Dialog open={isAlbumDialogOpen} onOpenChange={setIsAlbumDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingAlbum ? 'Edit Album' : 'New Album'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveAlbum} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Title</label>
                <Input
                  value={albumForm.title}
                  onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value, slug: editingAlbum ? albumForm.slug : generateSlug(e.target.value) })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Slug</label>
                <Input
                  value={albumForm.slug}
                  onChange={(e) => setAlbumForm({ ...albumForm, slug: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Department</label>
                <Select value={albumForm.department_id} onValueChange={(v) => setAlbumForm({ ...albumForm, department_id: v === 'none' ? '' : v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Department</SelectItem>
                    {departments.map((d) => (
                      <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Cover Image URL</label>
                <Input
                  value={albumForm.cover_image_url}
                  onChange={(e) => setAlbumForm({ ...albumForm, cover_image_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={albumForm.description}
                  onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch checked={albumForm.is_published} onCheckedChange={(c) => setAlbumForm({ ...albumForm, is_published: c })} />
                  <span className="text-sm">Published</span>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={albumForm.is_featured} onCheckedChange={(c) => setAlbumForm({ ...albumForm, is_featured: c })} />
                  <span className="text-sm">Featured</span>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAlbumDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Item Dialog */}
        <Dialog open={isItemDialogOpen} onOpenChange={setIsItemDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingItem ? 'Edit Item' : 'Add Item'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveItem} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Media URL</label>
                <Input
                  value={itemForm.media_url}
                  onChange={(e) => setItemForm({ ...itemForm, media_url: e.target.value })}
                  placeholder="https://..."
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Media Type</label>
                <Select value={itemForm.media_type} onValueChange={(v) => setItemForm({ ...itemForm, media_type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Title (optional)</label>
                <Input
                  value={itemForm.title}
                  onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Caption (optional)</label>
                <Textarea
                  value={itemForm.caption}
                  onChange={(e) => setItemForm({ ...itemForm, caption: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsItemDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </AdminLayout>
    </AdminGuard>
  );
};

export default AdminAlbums;
