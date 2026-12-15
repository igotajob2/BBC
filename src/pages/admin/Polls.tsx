import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { Plus, Pencil, Trash2, BarChart3, X } from 'lucide-react';
import { format } from 'date-fns';
import type { Poll, PollPosition } from '@/lib/types';

const POLL_POSITIONS: { value: PollPosition; label: string }[] = [
  { value: 'sidebar', label: 'Sidebar' },
  { value: 'homepage_top', label: 'Homepage Top' },
  { value: 'homepage_bottom', label: 'Homepage Bottom' },
  { value: 'article_end', label: 'End of Articles' },
];

const AdminPolls = () => {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [voteCounts, setVoteCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPoll, setEditingPoll] = useState<Poll | null>(null);
  const [formData, setFormData] = useState({
    question: '',
    options: ['', ''],
    position: 'sidebar' as PollPosition,
    is_active: true,
    ends_at: '',
  });
  const { toast } = useToast();

  const fetchPolls = async () => {
    const { data, error } = await supabase
      .from('polls')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: 'Error', description: 'Failed to fetch polls', variant: 'destructive' });
    } else {
      const pollsData = data.map(poll => ({
        ...poll,
        options: Array.isArray(poll.options) ? poll.options as string[] : [],
        position: (poll.position || 'sidebar') as PollPosition
      })) as Poll[];
      setPolls(pollsData);
      
      // Fetch vote counts for each poll
      const counts: Record<string, number> = {};
      for (const poll of pollsData) {
        const { count } = await supabase
          .from('poll_votes')
          .select('*', { count: 'exact', head: true })
          .eq('poll_id', poll.id);
        counts[poll.id] = count || 0;
      }
      setVoteCounts(counts);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validOptions = formData.options.filter(o => o.trim() !== '');
    if (validOptions.length < 2) {
      toast({ title: 'Error', description: 'At least 2 options required', variant: 'destructive' });
      return;
    }
    
    const payload = {
      question: formData.question,
      options: validOptions,
      position: formData.position,
      is_active: formData.is_active,
      ends_at: formData.ends_at || null,
    };
    
    if (editingPoll) {
      const { error } = await supabase
        .from('polls')
        .update(payload)
        .eq('id', editingPoll.id);

      if (error) {
        toast({ title: 'Error', description: 'Failed to update', variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Poll updated' });
        fetchPolls();
        setDialogOpen(false);
        resetForm();
      }
    } else {
      const { error } = await supabase
        .from('polls')
        .insert([payload]);

      if (error) {
        toast({ title: 'Error', description: 'Failed to create', variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Poll created' });
        fetchPolls();
        setDialogOpen(false);
        resetForm();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this poll?')) return;
    
    const { error } = await supabase
      .from('polls')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to delete', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Poll deleted' });
      fetchPolls();
    }
  };

  const toggleActive = async (poll: Poll) => {
    const { error } = await supabase
      .from('polls')
      .update({ is_active: !poll.is_active })
      .eq('id', poll.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
    } else {
      fetchPolls();
    }
  };

  const resetForm = () => {
    setFormData({
      question: '',
      options: ['', ''],
      position: 'sidebar',
      is_active: true,
      ends_at: '',
    });
    setEditingPoll(null);
  };

  const openEdit = (poll: Poll) => {
    setEditingPoll(poll);
    setFormData({
      question: poll.question,
      options: poll.options.length >= 2 ? poll.options : ['', ''],
      position: poll.position,
      is_active: poll.is_active,
      ends_at: poll.ends_at || '',
    });
    setDialogOpen(true);
  };

  const addOption = () => {
    if (formData.options.length < 6) {
      setFormData({ ...formData, options: [...formData.options, ''] });
    }
  };

  const removeOption = (index: number) => {
    if (formData.options.length > 2) {
      setFormData({
        ...formData,
        options: formData.options.filter((_, i) => i !== index),
      });
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <AdminGuard>
      <AdminLayout>
        <Helmet>
          <title>Polls - BBC Admin</title>
        </Helmet>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Polls</h1>
                <p className="text-muted-foreground">Engage readers with interactive polls</p>
              </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Poll
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingPoll ? 'Edit Poll' : 'New Poll'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="question">Question</Label>
                    <Input
                      id="question"
                      value={formData.question}
                      onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                      placeholder="What do you think about...?"
                      required
                    />
                  </div>
                  <div>
                    <Label>Options</Label>
                    <div className="space-y-2 mt-2">
                      {formData.options.map((option, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={option}
                            onChange={(e) => updateOption(index, e.target.value)}
                            placeholder={`Option ${index + 1}`}
                          />
                          {formData.options.length > 2 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeOption(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    {formData.options.length < 6 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={addOption}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Option
                      </Button>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="position">Display Position</Label>
                    <Select
                      value={formData.position}
                      onValueChange={(value: PollPosition) => setFormData({ ...formData, position: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {POLL_POSITIONS.map((pos) => (
                          <SelectItem key={pos.value} value={pos.value}>
                            {pos.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="ends_at">End Date (optional)</Label>
                    <Input
                      id="ends_at"
                      type="datetime-local"
                      value={formData.ends_at}
                      onChange={(e) => setFormData({ ...formData, ends_at: e.target.value })}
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
                    {editingPoll ? 'Update' : 'Create'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Question</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Options</TableHead>
                  <TableHead>Votes</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">Loading...</TableCell>
                  </TableRow>
                ) : polls.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No polls yet
                    </TableCell>
                  </TableRow>
                ) : (
                  polls.map((poll) => (
                    <TableRow key={poll.id}>
                      <TableCell className="font-medium max-w-xs truncate">{poll.question}</TableCell>
                      <TableCell>
                        <span className="px-2 py-1 bg-muted rounded text-xs">
                          {POLL_POSITIONS.find(p => p.value === poll.position)?.label || poll.position}
                        </span>
                      </TableCell>
                      <TableCell>{poll.options.length}</TableCell>
                      <TableCell>{voteCounts[poll.id] || 0}</TableCell>
                      <TableCell>
                        <Switch
                          checked={poll.is_active}
                          onCheckedChange={() => toggleActive(poll)}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(poll)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(poll.id)}>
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

export default AdminPolls;
