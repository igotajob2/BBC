import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Eye, Check, X, Trash2, Search, Filter, Newspaper, PackageCheck, Truck } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface Subscription {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  subscription_type: string;
  edition_preference: string;
  delivery_method: string;
  duration_months: number;
  notes: string | null;
  status: string;
  admin_notes: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  created_at: string;
  delivery_status: string;
  last_delivered_at: string | null;
  total_deliveries: number;
  delivery_notes: string | null;
}

export default function Subscriptions() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Subscription | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  useEffect(() => { fetchSubscriptions(); }, [statusFilter]);

  const fetchSubscriptions = async () => {
    setLoading(true);
    let query = supabase
      .from('newspaper_subscriptions')
      .select('*')
      .order('created_at', { ascending: false });

    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    const { data, error } = await query;
    if (error) toast({ title: 'Error loading subscriptions', description: error.message, variant: 'destructive' });
    else setSubscriptions((data || []) as Subscription[]);
    setLoading(false);
  };

  const updateStatus = async (sub: Subscription, status: string) => {
    const { error } = await supabase
      .from('newspaper_subscriptions')
      .update({ status, admin_notes: adminNotes || null, reviewed_at: new Date().toISOString(), reviewed_by: user?.id })
      .eq('id', sub.id);
    if (error) toast({ title: 'Error', description: error.message, variant: 'destructive' });
    else { toast({ title: `Subscription ${status}` }); setViewOpen(false); setAdminNotes(''); fetchSubscriptions(); }
  };

  const markDelivered = async (sub: Subscription) => {
    const { error } = await supabase
      .from('newspaper_subscriptions')
      .update({
        delivery_status: 'delivered',
        last_delivered_at: new Date().toISOString(),
        total_deliveries: (sub.total_deliveries || 0) + 1,
        delivery_notes: deliveryNotes || sub.delivery_notes,
      })
      .eq('id', sub.id);
    if (error) toast({ title: 'Error', description: error.message, variant: 'destructive' });
    else {
      toast({ title: 'Delivery marked as done! ✅' });
      setDeliveryNotes('');
      setViewOpen(false);
      fetchSubscriptions();
    }
  };

  const resetDeliveryStatus = async (sub: Subscription) => {
    const { error } = await supabase
      .from('newspaper_subscriptions')
      .update({ delivery_status: 'pending' })
      .eq('id', sub.id);
    if (error) toast({ title: 'Error', description: error.message, variant: 'destructive' });
    else { toast({ title: 'Delivery status reset to pending' }); fetchSubscriptions(); }
  };

  const handleDelete = async () => {
    if (!selected) return;
    const { error } = await supabase.from('newspaper_subscriptions').delete().eq('id', selected.id);
    if (error) toast({ title: 'Error', description: error.message, variant: 'destructive' });
    else { toast({ title: 'Subscription deleted' }); setDeleteOpen(false); setSelected(null); fetchSubscriptions(); }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
      approved: 'bg-green-500/10 text-green-600 border-green-500/20',
      rejected: 'bg-red-500/10 text-red-600 border-red-500/20',
      active: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
      cancelled: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
    };
    return <Badge variant="outline" className={styles[status] || ''}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };

  const getDeliveryBadge = (status: string) => {
    if (status === 'delivered') return <Badge className="bg-green-600 text-white"><PackageCheck className="h-3 w-3 mr-1" />Delivered</Badge>;
    if (status === 'in_transit') return <Badge className="bg-blue-600 text-white"><Truck className="h-3 w-3 mr-1" />In Transit</Badge>;
    return <Badge variant="outline" className="text-muted-foreground">Pending</Badge>;
  };

  const filtered = subscriptions.filter(s =>
    s.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const pendingCount = subscriptions.filter(s => s.status === 'pending').length;

  return (
    <AdminGuard>
      <AdminLayout title="Newspaper Subscriptions">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by name or email..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="h-4 w-4 mr-2" /><SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="pending">Pending ({pendingCount})</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Edition</TableHead>
                  <TableHead>Delivery</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Delivery Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No subscriptions found</TableCell></TableRow>
                ) : filtered.map(sub => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">
                      <div>{sub.full_name}</div>
                      <div className="text-xs text-muted-foreground">{sub.email}</div>
                    </TableCell>
                    <TableCell className="capitalize">{sub.subscription_type}</TableCell>
                    <TableCell className="capitalize">{sub.edition_preference}</TableCell>
                    <TableCell className="capitalize">{sub.delivery_method}</TableCell>
                    <TableCell>{getStatusBadge(sub.status)}</TableCell>
                    <TableCell>{getDeliveryBadge(sub.delivery_status)}</TableCell>
                    <TableCell>{format(new Date(sub.created_at), 'MMM d, yyyy')}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {sub.status === 'approved' && sub.delivery_status !== 'delivered' && (
                          <Button variant="default" size="sm" onClick={() => markDelivered(sub)} title="Mark as Delivered">
                            <PackageCheck className="h-4 w-4 mr-1" />Done
                          </Button>
                        )}
                        {sub.delivery_status === 'delivered' && (
                          <Button variant="outline" size="sm" onClick={() => resetDeliveryStatus(sub)} title="Reset delivery">
                            Reset
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => { setSelected(sub); setAdminNotes(sub.admin_notes || ''); setDeliveryNotes(sub.delivery_notes || ''); setViewOpen(true); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { setSelected(sub); setDeleteOpen(true); }}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {selected && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl flex items-center gap-2"><Newspaper className="h-5 w-5" />Subscription Order</DialogTitle>
                  <DialogDescription>Ordered by {selected.full_name} on {format(new Date(selected.created_at), 'MMMM d, yyyy')}</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2"><span className="text-sm font-medium">Status:</span>{getStatusBadge(selected.status)}</div>
                    <div className="flex items-center gap-2"><span className="text-sm font-medium">Delivery:</span>{getDeliveryBadge(selected.delivery_status)}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="font-medium">Email:</span> {selected.email}</div>
                    <div><span className="font-medium">Phone:</span> {selected.phone || 'N/A'}</div>
                    <div className="col-span-2"><span className="font-medium">Address:</span> {selected.address}, {selected.city}, {selected.state} {selected.zip_code}</div>
                    <div><span className="font-medium">Plan:</span> <span className="capitalize">{selected.subscription_type}</span></div>
                    <div><span className="font-medium">Edition:</span> <span className="capitalize">{selected.edition_preference}</span></div>
                    <div><span className="font-medium">Delivery:</span> <span className="capitalize">{selected.delivery_method}</span></div>
                    <div><span className="font-medium">Duration:</span> {selected.duration_months} month{selected.duration_months > 1 ? 's' : ''}</div>
                    <div><span className="font-medium">Total Deliveries:</span> {selected.total_deliveries}</div>
                    {selected.last_delivered_at && <div><span className="font-medium">Last Delivered:</span> {format(new Date(selected.last_delivered_at), 'MMM d, yyyy h:mm a')}</div>}
                  </div>
                  {selected.notes && (
                    <div><h4 className="text-sm font-medium mb-1">Customer Notes</h4><p className="text-muted-foreground text-sm p-3 bg-muted rounded-lg">{selected.notes}</p></div>
                  )}
                  
                  {/* Delivery Tracking Section */}
                  {selected.status === 'approved' && (
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-medium mb-2 flex items-center gap-2"><Truck className="h-4 w-4" />Delivery Tracking</h4>
                      <div className="space-y-2">
                        <Textarea placeholder="Delivery notes (optional)..." value={deliveryNotes} onChange={e => setDeliveryNotes(e.target.value)} rows={2} />
                        <Button onClick={() => markDelivered(selected)} className="w-full"><PackageCheck className="h-4 w-4 mr-2" />Mark as Delivered ✅</Button>
                      </div>
                    </div>
                  )}

                  {selected.status === 'pending' && (
                    <div>
                      <h4 className="text-sm font-medium mb-1">Admin Notes</h4>
                      <Textarea placeholder="Add notes..." value={adminNotes} onChange={e => setAdminNotes(e.target.value)} rows={3} />
                    </div>
                  )}
                </div>
                <DialogFooter className="flex-col sm:flex-row gap-2">
                  {selected.status === 'pending' && (
                    <>
                      <Button variant="outline" onClick={() => updateStatus(selected, 'rejected')}><X className="h-4 w-4 mr-2" />Reject</Button>
                      <Button onClick={() => updateStatus(selected, 'approved')}><Check className="h-4 w-4 mr-2" />Approve</Button>
                    </>
                  )}
                  {selected.status !== 'pending' && <Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button>}
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Delete Subscription</AlertDialogTitle><AlertDialogDescription>Are you sure? This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </AdminLayout>
    </AdminGuard>
  );
}
