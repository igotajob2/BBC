import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { rebrandContent } from '@/lib/rebrand';

export function useEditablePage<T = Record<string, unknown>>(pageKey: string, defaultContent: T) {
  const [content, setContent] = useState<T>(defaultContent);
  const [isLoading, setIsLoading] = useState(true);

  const fetchContent = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('editable_pages')
        .select('content')
        .eq('page_key', pageKey)
        .single();

      if (error) throw error;
      if (data?.content) {
        setContent(rebrandContent({ ...defaultContent, ...(data.content as unknown as T) }));
      }
    } catch (error) {
      console.error(`Error fetching ${pageKey} page:`, error);
    } finally {
      setIsLoading(false);
    }
  }, [pageKey]);

  const updateContent = async (newContent: T) => {
    try {
      const { error } = await supabase
        .from('editable_pages')
        .update({
          content: newContent as unknown as Json,
          updated_at: new Date().toISOString(),
        })
        .eq('page_key', pageKey);

      if (error) throw error;
      setContent(newContent);
      return { success: true };
    } catch (error) {
      console.error(`Error updating ${pageKey} page:`, error);
      return { success: false, error };
    }
  };

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  return { content, isLoading, updateContent, refetch: fetchContent };
}
