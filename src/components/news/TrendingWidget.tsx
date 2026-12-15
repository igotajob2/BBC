import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Article } from '@/lib/types';
import { parseArticles } from '@/lib/types';

export function TrendingWidget() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      const { data } = await supabase
        .from('articles')
        .select('*, categories(*)')
        .eq('is_published', true)
        .order('views', { ascending: false })
        .limit(5);

      if (data) {
        setArticles(parseArticles(data));
      }
      setIsLoading(false);
    };

    fetchTrending();
  }, []);

  if (isLoading) {
    return (
      <div className="bg-card rounded-lg border border-border p-4">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h3 className="font-headline text-lg font-bold uppercase tracking-wide">Most Read</h3>
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-muted rounded w-full mb-2" />
              <div className="h-3 bg-muted rounded w-1/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (articles.length === 0) {
    return null;
  }

  return (
    <div className="bg-card rounded-lg border border-border p-4">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-5 w-5 text-primary" />
        <h3 className="font-headline text-lg font-bold uppercase tracking-wide">Most Read</h3>
      </div>
      <div className="space-y-4">
        {articles.map((article, index) => (
          <Link
            key={article.id}
            to={`/article/${article.slug}`}
            className="group flex gap-3 items-start"
          >
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary font-headline font-bold flex items-center justify-center text-sm">
              {index + 1}
            </span>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                {article.title}
              </h4>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <Eye className="h-3 w-3" />
                <span>{article.views.toLocaleString()} views</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}