import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { Plus, Pencil, Trash2, Radio, Upload } from 'lucide-react';
import { format } from 'date-fns';
import type { LiveUpdate, LiveContentType } from '@/lib/types';

const AdminLiveUpdates = () => {
  const [updates, setUpdates] = useState<LiveUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<LiveUpdate | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    content_type: 'text' as LiveContentType,
    media_url: '',
    priority: 0,
    is_active: true,
  });
  const { toast } = useToast();

  const fetchUpdates = async () => {
    const { data, error } = await supabase
      .from('live_updates')
      .select('*')
      .order('priority', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: 'Error', description: 'Failed to fetch live updates', variant: 'destructive' });
    } else {
      setUpdates(data.map(item => ({
        ...item,
        content_type: (item.content_type || 'text') as LiveContentType
      })));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUpdates();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `live-updates/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('articles')
      .upload(filePath, file);

    if (uploadError) {
      toast({ title: 'Error', description: 'Failed to upload file', variant: 'destructive' });
    } else {
      const { data } = supabase.storage.from('articles').getPublicUrl(filePath);
      setFormData({ ...formData, media_url: data.publicUrl });
      toast({ title: 'Success', description: 'File uploaded' });
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      media_url: formData.media_url || null,
    };
    
    if (editingUpdate) {
      const { error } = await supabase
        .from('live_updates')
        .update(payload)
        .eq('id', editingUpdate.id);

      if (error) {
        toast({ title: 'Error', description: 'Failed to update', variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Live update modified' });
        fetchUpdates();
        setDialogOpen(false);
        resetForm();
      }
    } else {
      const { error } = await supabase
        .from('live_updates')
        .insert([payload]);

      if (error) {
        toast({ title: 'Error', description: 'Failed to create', variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Live update created' });
        fetchUpdates();
        setDialogOpen(false);
        resetForm();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this update?')) return;
    
    const { error } = await supabase
      .from('live_updates')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to delete', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Live update deleted' });
      fetchUpdates();
    }
  };

  const toggleActive = async (update: LiveUpdate) => {
    const { error } = await supabase
      .from('live_updates')
      .update({ is_active: !update.is_active })
      .eq('id', update.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
    } else {
      fetchUpdates();
    }
  };

  const resetForm = () => {
    setFormData({ title: '', content: '', content_type: 'text', media_url: '', priority: 0, is_active: true });
    setEditingUpdate(null);
  };

  const openEdit = (update: LiveUpdate) => {
    setEditingUpdate(update);
    setFormData({
      title: update.title,
      content: update.content,
      content_type: update.content_type,
      media_url: update.media_url || '',
      priority: update.priority,
      is_active: update.is_active,
    });
    setDialogOpen(true);
  };

  return (
    <AdminGuard>
      <AdminLayout>
        <Helmet>
          <title>Live Updates - BBC Admin</title>
        </Helmet>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Radio className="h-8 w-8 text-destructive" />
              <div>
                <h1 className="text-2xl font-bold">Live Updates</h1>
                <p className="text-muted-foreground">Manage real-time news with video, images & text</p>
              </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Update
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{editingUpdate ? 'Edit Update' : 'New Live Update'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="content">Content</Label>
                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      rows={3}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="content_type">Content Type</Label>
                    <Select
                      value={formData.content_type}
                      onValueChange={(value: LiveContentType) => setFormData({ ...formData, content_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text Only</SelectItem>
                        <SelectItem value="image">Image</SelectItem>
                        <SelectItem value="video">Video</SelectItem>
                        <SelectItem value="embed">Embed (YouTube/Twitter)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {formData.content_type !== 'text' && (
                    <div>
                      <Label>Media</Label>
                      {formData.content_type === 'embed' ? (
                        <Input
                          placeholder="Enter embed URL (YouTube, Twitter, etc.)"
                          value={formData.media_url}
                          onChange={(e) => setFormData({ ...formData, media_url: e.target.value })}
                        />
                      ) : (
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Input
                              placeholder="Media URL"
                              value={formData.media_url}
                              onChange={(e) => setFormData({ ...formData, media_url: e.target.value })}
                              className="flex-1"
                            />
                            <Label htmlFor="media-upload" className="cursor-pointer">
                              <div className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80">
                                <Upload className="h-4 w-4" />
                                {uploading ? 'Uploading...' : 'Upload'}
                              </div>
                              <input
                                id="media-upload"
                                type="file"
                                accept={formData.content_type === 'video' ? 'video/*' : 'image/*'}
                                onChange={handleFileUpload}
                                className="hidden"
                                disabled={uploading}
                              />
                            </Label>
                          </div>
                          {formData.media_url && formData.content_type === 'image' && (
                            <img src={formData.media_url} alt="Preview" className="w-full h-32 object-cover rounded" />
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div>
                    <Label htmlFor="priority">Priority (higher = more important)</Label>
                    <Input
                      id="priority"
                      type="number"
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                    />
                    <Label htmlFor="is_active">Active</Label>
                  </div>
                  <Button type="submit" className="w-full">
                    {editingUpdate ? 'Update' : 'Create'}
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
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">Loading...</TableCell>
                  </TableRow>
                ) : updates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No live updates yet
                    </TableCell>
                  </TableRow>
                ) : (
                  updates.map((update) => (
                    <TableRow key={update.id}>
                      <TableCell className="font-medium">{update.title}</TableCell>
                      <TableCell>
                        <span className="capitalize px-2 py-1 bg-muted rounded text-xs">
                          {update.content_type}
                        </span>
                      </TableCell>
                      <TableCell>{update.priority}</TableCell>
                      <TableCell>
                        <Switch
                          checked={update.is_active}
                          onCheckedChange={() => toggleActive(update)}
                        />
                      </TableCell>
                      <TableCell>{format(new Date(update.created_at), 'MMM d, HH:mm')}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(update)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(update.id)}>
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
      </AdminLayout>
    </AdminGuard>
  );
};

export default AdminLiveUpdates;
