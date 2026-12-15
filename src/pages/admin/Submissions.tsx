import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Eye, Check, X, Trash2, Search, Filter, Image } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ArticleSubmission, SubmissionStatus } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';

export default function Submissions() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<ArticleSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedSubmission, setSelectedSubmission] = useState<ArticleSubmission | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    fetchSubmissions();
  }, [statusFilter]);

  const fetchSubmissions = async () => {
    setLoading(true);
    let query = supabase
      .from('article_submissions')
      .select('*, categories(name)')
      .order('created_at', { ascending: false });

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter as SubmissionStatus);
    }

    const { data, error } = await query;
    
    if (error) {
      toast({
        title: 'Error loading submissions',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      // Map data to match ArticleSubmission type
      const mappedData: ArticleSubmission[] = (data || []).map((item: any) => ({
        ...item,
        categories: item.categories ? { ...item.categories, id: '', slug: '', description: null, created_at: '' } : undefined,
      }));
      setSubmissions(mappedData);
    }
    setLoading(false);
  };

  const handleApprove = async (submission: ArticleSubmission) => {
    try {
      // Generate slug from title
      const slug = submission.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      // Create article from submission
      const { error: articleError } = await supabase
        .from('articles')
        .insert({
          title: submission.title,
          slug: `${slug}-${Date.now()}`,
          excerpt: submission.excerpt,
          content: submission.content,
          category_id: submission.category_id,
          image_url: submission.attachments?.[0] || null,
          author_name: submission.rp_name,
          is_published: false, // Create as draft
        });

      if (articleError) throw articleError;

      // Update submission status
      const { error: updateError } = await supabase
        .from('article_submissions')
        .update({
          status: 'approved' as SubmissionStatus,
          admin_notes: adminNotes || null,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id,
        })
        .eq('id', submission.id);

      if (updateError) throw updateError;

      toast({
        title: 'Submission approved',
        description: 'Article draft has been created.',
      });

      setViewDialogOpen(false);
      setAdminNotes('');
      fetchSubmissions();
    } catch (error: any) {
      toast({
        title: 'Error approving submission',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleReject = async (submission: ArticleSubmission) => {
    try {
      const { error } = await supabase
        .from('article_submissions')
        .update({
          status: 'rejected' as SubmissionStatus,
          admin_notes: adminNotes || null,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id,
        })
        .eq('id', submission.id);

      if (error) throw error;

      toast({
        title: 'Submission rejected',
      });

      setViewDialogOpen(false);
      setAdminNotes('');
      fetchSubmissions();
    } catch (error: any) {
      toast({
        title: 'Error rejecting submission',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!selectedSubmission) return;

    try {
      const { error } = await supabase
        .from('article_submissions')
        .delete()
        .eq('id', selectedSubmission.id);

      if (error) throw error;

      toast({
        title: 'Submission deleted',
      });

      setDeleteDialogOpen(false);
      setSelectedSubmission(null);
      fetchSubmissions();
    } catch (error: any) {
      toast({
        title: 'Error deleting submission',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const openViewDialog = (submission: ArticleSubmission) => {
    setSelectedSubmission(submission);
    setAdminNotes(submission.admin_notes || '');
    setViewDialogOpen(true);
  };

  const getStatusBadge = (status: SubmissionStatus) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Pending</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">Rejected</Badge>;
    }
  };

  const filteredSubmissions = submissions.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.discord_username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.rp_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingCount = submissions.filter(s => s.status === 'pending').length;

  return (
    <AdminGuard>
      <AdminLayout title="Article Submissions">
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, Discord, or RP name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Submissions</SelectItem>
                <SelectItem value="pending">Pending ({pendingCount})</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Discord</TableHead>
                  <TableHead>RP Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Loading submissions...
                    </TableCell>
                  </TableRow>
                ) : filteredSubmissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No submissions found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubmissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell className="font-medium max-w-[200px] truncate">
                        {submission.title}
                      </TableCell>
                      <TableCell>{submission.discord_username}</TableCell>
                      <TableCell>{submission.rp_name}</TableCell>
                      <TableCell>
                        {(submission as any).categories?.name || '-'}
                      </TableCell>
                      <TableCell>{getStatusBadge(submission.status)}</TableCell>
                      <TableCell>
                        {format(new Date(submission.created_at), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openViewDialog(submission)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedSubmission(submission);
                              setDeleteDialogOpen(true);
                            }}
                          >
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

        {/* View Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            {selectedSubmission && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl">{selectedSubmission.title}</DialogTitle>
                  <DialogDescription>
                    Submitted by {selectedSubmission.rp_name} ({selectedSubmission.discord_username}) on{' '}
                    {format(new Date(selectedSubmission.created_at), 'MMMM d, yyyy')}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Status:</span>
                    {getStatusBadge(selectedSubmission.status)}
                  </div>

                  {selectedSubmission.excerpt && (
                    <div>
                      <h4 className="text-sm font-medium mb-1">Excerpt</h4>
                      <p className="text-muted-foreground">{selectedSubmission.excerpt}</p>
                    </div>
                  )}

                  <div>
                    <h4 className="text-sm font-medium mb-1">Content</h4>
                    <div className="p-4 bg-muted rounded-lg whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                      {selectedSubmission.content}
                    </div>
                  </div>

                  {selectedSubmission.attachments && selectedSubmission.attachments.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                        <Image className="h-4 w-4" />
                        Attachments ({selectedSubmission.attachments.length})
                      </h4>
                      <div className="flex flex-wrap gap-3">
                        {selectedSubmission.attachments.map((url, index) => (
                          <a
                            key={index}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-32 h-32 rounded-lg overflow-hidden border hover:ring-2 ring-primary transition-all"
                          >
                            <img
                              src={url}
                              alt={`Attachment ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedSubmission.status === 'pending' && (
                    <div>
                      <h4 className="text-sm font-medium mb-1">Admin Notes (Optional)</h4>
                      <Textarea
                        placeholder="Add notes for this submission..."
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        rows={3}
                      />
                    </div>
                  )}
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2">
                  {selectedSubmission.status === 'pending' && (
                    <>
                      <Button
                        variant="outline"
                        onClick={() => handleReject(selectedSubmission)}
                        className="w-full sm:w-auto"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                      <Button
                        onClick={() => handleApprove(selectedSubmission)}
                        className="w-full sm:w-auto"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Approve & Create Draft
                      </Button>
                    </>
                  )}
                  {selectedSubmission.status !== 'pending' && (
                    <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
                      Close
                    </Button>
                  )}
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Submission</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this submission? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </AdminLayout>
    </AdminGuard>
  );
}
