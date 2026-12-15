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

      if (data) setBreakingNews(data as Article[]);
    };

    fetchBreakingNews();

    const channel = supabase
      .channel('breaking-news')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'articles', filter: 'is_breaking=eq.true' },
        () => fetchBreakingNews()
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  if (breakingNews.length === 0) return null;

  const items = (
    <div className="flex shrink-0 items-center">
      {breakingNews.map((article, index) => (
        <span key={article.id} className="inline-flex shrink-0 items-center">
          <Link to={`/article/${article.slug}`} className="hover:underline">{article.title}</Link>
          {index < breakingNews.length - 1 && <span className="mx-8 text-black/40">/</span>}
        </span>
      ))}
    </div>
  );

  return (
    <div className="bg-breaking text-black">
      <div className="container flex items-center gap-4 py-2">
        <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] breaking-pulse">
          <AlertCircle className="h-3.5 w-3.5" />
          <span>Breaking</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="breaking-ticker flex w-max whitespace-nowrap text-sm">
            {items}
            <div aria-hidden="true" className="flex">{items}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
