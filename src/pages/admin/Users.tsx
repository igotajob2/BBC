import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Users, UserPlus, Shield, Trash2, Search, Crown, Key } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import type { Json } from '@/integrations/supabase/types';
import { emailToUsername, isValidUsername, usernameToEmail } from '@/lib/adminAuth';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

interface UserWithRole {
  id: string;
  user_id: string;
  role: AppRole;
}

interface UserPermission {
  id: string;
  user_id: string;
  is_super_admin: boolean;
  can_manage_users: boolean;
  can_manage_articles: boolean;
  can_manage_categories: boolean;
  can_manage_advertisements: boolean;
  can_manage_polls: boolean;
  can_manage_newspapers: boolean;
  can_manage_live_updates: boolean;
  can_manage_submissions: boolean;
  can_view_logs: boolean;
  can_manage_settings: boolean;
  can_manage_banners: boolean;
  can_manage_albums: boolean;
  can_manage_pages: boolean;
}

const permissionLabels: Record<string, string> = {
  can_manage_users: 'Manage Users',
  can_manage_articles: 'Manage Articles',
  can_manage_categories: 'Manage Categories',
  can_manage_advertisements: 'Manage Advertisements',
  can_manage_polls: 'Manage Polls',
  can_manage_newspapers: 'Manage Newspapers',
  can_manage_live_updates: 'Manage Live Updates',
  can_manage_submissions: 'Manage Subscriptions',
  can_manage_banners: 'Manage Banners',
  can_manage_albums: 'Manage Albums',
  can_manage_pages: 'Manage Pages',
  can_view_logs: 'View Activity Logs',
  can_manage_settings: 'Manage Settings',
};

const AdminUsers = () => {
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [userPermissions, setUserPermissions] = useState<Record<string, UserPermission>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<AppRole>('admin');
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();
  const { user, isSuperAdmin, hasPermission } = useAuth();

  const canManageUsers = isSuperAdmin || hasPermission('can_manage_users');

  const fetchUsers = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('user_roles')
      .select('*')
      .order('role');

    if (error) {
      console.error('Error fetching users:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load users.',
      });
    } else {
      setUsers(data || []);
      
      // Fetch permissions for all users
      const userIds = (data || []).map(u => u.user_id);
      if (userIds.length > 0) {
        const { data: permsData } = await supabase
          .from('user_permissions')
          .select('*')
          .in('user_id', userIds);
        
        const permsMap: Record<string, UserPermission> = {};
        (permsData || []).forEach(p => {
          permsMap[p.user_id] = p as UserPermission;
        });
        setUserPermissions(permsMap);
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const logAction = async (action: string, entityType: string, entityId?: string, details?: Record<string, unknown>) => {
    if (!user) return;
    try {
      await supabase.from('admin_logs').insert([{
        user_id: user.id,
        user_email: user.email || null,
        action,
        entity_type: entityType,
        entity_id: entityId || null,
        details: (details || {}) as Json,
      }]);
    } catch (e) {
      console.error('Failed to log action:', e);
    }
  };

  const handleCreateUser = async () => {
    if (!newUsername || !newUserPassword) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Username and password are required.',
      });
      return;
    }

    if (!isValidUsername(newUsername)) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Username must be 3-32 chars (letters, numbers, dot, underscore, hyphen).',
      });
      return;
    }

    if (newUserPassword.length < 6) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Password must be at least 6 characters.',
      });
      return;
    }

    setIsCreating(true);

    try {
      const { data, error } = await supabase.functions.invoke('create-staff-user', {
        body: {
          username: newUsername.trim().toLowerCase(),
          email: usernameToEmail(newUsername),
          password: newUserPassword,
          role: newUserRole,
        },
      });

      if (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error.message || 'Failed to create user.',
        });
        setIsCreating(false);
        return;
      }

      if (data?.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: data.error,
        });
        setIsCreating(false);
        return;
      }

      await logAction('create_user', 'user', data?.userId, {
        username: newUsername.trim().toLowerCase(),
        role: newUserRole,
      });

      toast({
        title: 'User Created',
        description: `${newUsername.trim().toLowerCase()} has been created with ${newUserRole} role.`,
      });

      setNewUsername('');
      setNewUserPassword('');
      setNewUserRole('admin');
      setIsAddDialogOpen(false);
      fetchUsers();
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred.',
      });
    }

    setIsCreating(false);
  };

  const handleUpdateRole = async (userId: string, newRole: AppRole) => {
    const { error } = await supabase
      .from('user_roles')
      .update({ role: newRole })
      .eq('user_id', userId);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message,
      });
    } else {
      await logAction('update_role', 'user', userId, { new_role: newRole });
      toast({
        title: 'Role Updated',
        description: 'User role has been updated.',
      });
      fetchUsers();
    }
  };

  const handleUpdatePermission = async (userId: string, permission: string, value: boolean) => {
    const existingPerm = userPermissions[userId];
    
    if (existingPerm) {
      const { error } = await supabase
        .from('user_permissions')
        .update({ [permission]: value })
        .eq('user_id', userId);

      if (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error.message,
        });
      } else {
        await logAction('update_permission', 'user', userId, { permission, value });
        toast({
          title: 'Permission Updated',
          description: `${permissionLabels[permission]} has been ${value ? 'enabled' : 'disabled'}.`,
        });
        fetchUsers();
      }
    } else {
      // Create permissions record
      const { error } = await supabase.from('user_permissions').insert([{
        user_id: userId,
        [permission]: value,
      }]);

      if (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error.message,
        });
      } else {
        await logAction('create_permission', 'user', userId, { permission, value });
        fetchUsers();
      }
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'You must be logged in to delete users.',
        });
        return;
      }

      const response = await supabase.functions.invoke('delete-user', {
        body: { userId },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      if (response.data?.error) {
        throw new Error(response.data.error);
      }

      await logAction('delete_user', 'user', userId);
      toast({
        title: 'User Deleted',
        description: 'User has been completely removed from the system.',
      });
      fetchUsers();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete user',
      });
    }
  };

  const getRoleBadgeColor = (role: AppRole) => {
    switch (role) {
      case 'admin':
        return 'bg-primary/20 text-primary';
      case 'editor':
        return 'bg-category-environment/20 text-category-environment';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const filteredUsers = users.filter((u) => {
    const uname = emailToUsername((u as any).email);
    return u.user_id.toLowerCase().includes(searchTerm.toLowerCase()) || uname.includes(searchTerm.toLowerCase());
  });

  if (!canManageUsers) {
    return (
      <AdminGuard>
        <AdminLayout title="User Management">
          <div className="text-center py-12">
            <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to manage users.</p>
          </div>
        </AdminLayout>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <Helmet>
        <title>User Management - BBC Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <AdminLayout title="User Management">
        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by user ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {isSuperAdmin && (
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Create Account
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Staff Account</DialogTitle>
                  <DialogDescription>
                    Create a new admin or editor account. Only the primary admin can create accounts.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Username</label>
                    <Input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="username"
                      autoComplete="off"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Letters, numbers, dot, underscore, hyphen (3-32 chars).</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Password</label>
                    <Input
                      type="password"
                      value={newUserPassword}
                      onChange={(e) => setNewUserPassword(e.target.value)}
                      placeholder="Set a password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Role</label>
                    <Select value={newUserRole} onValueChange={(v) => setNewUserRole(v as AppRole)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin (Full Panel Access)</SelectItem>
                        <SelectItem value="editor">Editor (Limited Access)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateUser} disabled={isCreating}>
                    {isCreating ? 'Creating...' : 'Create Account'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Super Admin Banner */}
        {isSuperAdmin && (
          <div className="bg-gradient-to-r from-primary/20 to-primary/5 border border-primary/30 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-primary font-medium">
              <Crown className="h-5 w-5" />
              <span>Primary Administrator</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              As the master admin, you have full control over all users and permissions.
            </p>
          </div>
        )}

        {/* Users Table */}
        <div className="bg-card rounded-lg shadow-news-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold">User ID</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Role</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Status</th>
                  <th className="text-right px-4 py-3 text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        Loading users...
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No users found.</p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((userRole) => {
                    const perms = userPermissions[userRole.user_id];
                    const isSuper = perms?.is_super_admin;
                    
                    return (
                      <tr key={userRole.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <span className="font-mono text-sm">{userRole.user_id.slice(0, 8)}...</span>
                        </td>
                        <td className="px-4 py-3">
                          {isSuperAdmin && !isSuper ? (
                            <Select
                              value={userRole.role}
                              onValueChange={(v) => handleUpdateRole(userRole.user_id, v as AppRole)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="editor">Editor</SelectItem>
                                <SelectItem value="user">User</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <span className={`px-2 py-1 text-xs font-semibold rounded ${getRoleBadgeColor(userRole.role)}`}>
                              {userRole.role}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {isSuper ? (
                            <span className="flex items-center gap-1 text-primary font-medium text-sm">
                              <Crown className="h-4 w-4" />
                              Primary Admin
                            </span>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              Side Admin
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            {isSuperAdmin && !isSuper && userRole.user_id !== user?.id && (
                              <>
                                <Sheet>
                                  <SheetTrigger asChild>
                                    <Button variant="ghost" size="icon" title="Manage Permissions">
                                      <Key className="h-4 w-4" />
                                    </Button>
                                  </SheetTrigger>
                                  <SheetContent>
                                    <SheetHeader>
                                      <SheetTitle>User Permissions</SheetTitle>
                                      <SheetDescription>
                                        Configure what this user can access and manage.
                                      </SheetDescription>
                                    </SheetHeader>
                                    <div className="mt-6 space-y-4">
                                      {Object.entries(permissionLabels).map(([key, label]) => (
                                        <div key={key} className="flex items-center justify-between py-2 border-b border-border">
                                          <label className="text-sm font-medium">{label}</label>
                                          <Switch
                                            checked={perms?.[key as keyof UserPermission] as boolean || false}
                                            onCheckedChange={(checked) => handleUpdatePermission(userRole.user_id, key, checked)}
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  </SheetContent>
                                </Sheet>

                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Remove User?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        This will remove the user's access to the admin panel. This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleDeleteUser(userRole.user_id)}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        Remove
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </>
                            )}
                            {userRole.user_id === user?.id && (
                              <span className="text-xs text-muted-foreground">(You)</span>
                            )}
                            {isSuper && userRole.user_id !== user?.id && (
                              <span className="text-xs text-primary">Protected</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </AdminLayout>
    </AdminGuard>
  );
};

export default AdminUsers;
