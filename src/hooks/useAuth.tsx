import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

const SUPER_ADMIN_EMAIL = 'admin@ironsight.com';

interface UserPermissions {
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

const defaultPermissions: UserPermissions = {
  is_super_admin: false,
  can_manage_users: false,
  can_manage_articles: false,
  can_manage_categories: false,
  can_manage_advertisements: false,
  can_manage_polls: false,
  can_manage_newspapers: false,
  can_manage_live_updates: false,
  can_manage_submissions: false,
  can_view_logs: false,
  can_manage_settings: false,
  can_manage_banners: false,
  can_manage_albums: false,
  can_manage_pages: false,
};

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  permissions: UserPermissions;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  hasPermission: (permission: keyof UserPermissions) => boolean;
  refreshPermissions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [permissions, setPermissions] = useState<UserPermissions>(defaultPermissions);
  const [isLoading, setIsLoading] = useState(true);

  const checkAdminRole = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .eq('role', 'admin')
        .maybeSingle();

      if (error) {
        console.error('Error checking admin role:', error);
        return false;
      }

      return !!data;
    } catch (err) {
      console.error('Error in checkAdminRole:', err);
      return false;
    }
  };

  const fetchPermissions = async (userId: string, email: string | undefined) => {
    try {
      // Check if this is the super admin by email
      const isSuperAdminEmail = email === SUPER_ADMIN_EMAIL;

      const { data, error } = await supabase
        .from('user_permissions')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching permissions:', error);
      }

      if (data) {
        setPermissions({
          is_super_admin: data.is_super_admin || isSuperAdminEmail,
          can_manage_users: data.can_manage_users,
          can_manage_articles: data.can_manage_articles,
          can_manage_categories: data.can_manage_categories,
          can_manage_advertisements: data.can_manage_advertisements,
          can_manage_polls: data.can_manage_polls,
          can_manage_newspapers: data.can_manage_newspapers,
          can_manage_live_updates: data.can_manage_live_updates,
          can_manage_submissions: data.can_manage_submissions,
          can_view_logs: data.can_view_logs,
          can_manage_settings: data.can_manage_settings,
          can_manage_banners: data.can_manage_banners,
          can_manage_albums: data.can_manage_albums,
          can_manage_pages: data.can_manage_pages,
        });
        setIsSuperAdmin(data.is_super_admin || isSuperAdminEmail);
      } else if (isSuperAdminEmail) {
        // If super admin email but no permissions record, grant all
        const superAdminPermissions: UserPermissions = {
          is_super_admin: true,
          can_manage_users: true,
          can_manage_articles: true,
          can_manage_categories: true,
          can_manage_advertisements: true,
          can_manage_polls: true,
          can_manage_newspapers: true,
          can_manage_live_updates: true,
          can_manage_submissions: true,
          can_view_logs: true,
          can_manage_settings: true,
          can_manage_banners: true,
          can_manage_albums: true,
          can_manage_pages: true,
        };
        setPermissions(superAdminPermissions);
        setIsSuperAdmin(true);
      } else {
        setPermissions(defaultPermissions);
        setIsSuperAdmin(false);
      }
    } catch (err) {
      console.error('Error in fetchPermissions:', err);
      setPermissions(defaultPermissions);
    }
  };

  const refreshPermissions = async () => {
    if (user) {
      await fetchPermissions(user.id, user.email);
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          setTimeout(async () => {
            const adminStatus = await checkAdminRole(session.user.id);
            setIsAdmin(adminStatus);
            await fetchPermissions(session.user.id, session.user.email);
            setIsLoading(false);
          }, 0);
        } else {
          setIsAdmin(false);
          setIsSuperAdmin(false);
          setPermissions(defaultPermissions);
          setIsLoading(false);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        checkAdminRole(session.user.id).then(async (adminStatus) => {
          setIsAdmin(adminStatus);
          await fetchPermissions(session.user.id, session.user.email);
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
    setIsSuperAdmin(false);
    setPermissions(defaultPermissions);
  };

  const hasPermission = (permission: keyof UserPermissions): boolean => {
    if (isSuperAdmin || permissions.is_super_admin) return true;
    return permissions[permission] || false;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      isAdmin, 
      isSuperAdmin,
      permissions,
      isLoading, 
      signIn, 
      signOut,
      hasPermission,
      refreshPermissions
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
