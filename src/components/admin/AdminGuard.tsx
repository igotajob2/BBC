import { ReactNode, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface AdminGuardProps {
  children: ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { user, isAdmin, isLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [hasShownError, setHasShownError] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        navigate('/admin/login', { replace: true });
      } else if (!isAdmin) {
        if (!hasShownError) {
          toast({
            variant: 'destructive',
            title: 'Access Denied',
            description: 'You do not have admin privileges. Contact the primary admin.',
          });
          setHasShownError(true);
        }
        navigate('/admin/login?error=unauthorized', { replace: true });
      }
    }
  }, [user, isAdmin, isLoading, navigate, toast, hasShownError]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return <>{children}</>;
}
