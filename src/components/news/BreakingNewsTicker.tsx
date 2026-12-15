import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Article } from '@/lib/types';

export function BreakingNewsTicker() {
  const [breakingNews, setBreakingNews] = useState<Article[]>([]);

  useEffect(() => {
    const fetchBreakingNews = async () => {
      const { data } = await supabase
        .from('articles')
        .select('id, title, slug')
        .eq('is_breaking', true)
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(5);

      if (data) {
        setBreakingNews(data as Article[]);
      }
    };

    fetchBreakingNews();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('breaking-news')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'articles',
          filter: 'is_breaking=eq.true',
        },
        () => {
          fetchBreakingNews();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (breakingNews.length === 0) {
    return null;
  }

  return (
    <div className="bg-breaking text-primary-foreground overflow-hidden">
      <div className="container flex items-center gap-3 py-2">
        <div className="flex items-center gap-2 font-headline font-bold uppercase tracking-wider shrink-0 breaking-pulse">
          <AlertCircle className="h-4 w-4" />
          <span>Breaking</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="breaking-ticker whitespace-nowrap">
            {breakingNews.map((article, index) => (
              <span key={article.id} className="inline-block">
                <Link
                  to={`/article/${article.slug}`}
                  className="hover:underline"
                >
                  {article.title}
                </Link>
                {index < breakingNews.length - 1 && (
                  <span className="mx-6 text-primary-foreground/60">•</span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
