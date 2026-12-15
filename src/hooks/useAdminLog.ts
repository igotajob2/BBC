import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { Json } from '@/integrations/supabase/types';

export function useAdminLog() {
  const { user } = useAuth();

  const logAction = useCallback(
    async (
      action: string,
      entityType: string,
      entityId?: string,
      details?: Record<string, unknown>
    ) => {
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
      } catch (error) {
        console.error('Failed to log action:', error);
      }
    },
    [user]
  );

  return { logAction };
}
