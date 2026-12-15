import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, TrendingUp, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Article {
  id: string;
  title: string;
  slug: string;
  views: number;
}

export function MostReadWidget() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMostRead = async () => {
      const { data } = await supabase
        .from('articles')
        .select('id, title, slug, views')
        .eq('is_published', true)
        .order('views', { ascending: false })
        .limit(5);

      if (data) {
        setArticles(data);
      }
      setIsLoading(false);
    };

    fetchMostRead();
  }, []);

  if (isLoading) {
    return (
      <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-muted rounded w-1/3"></div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-muted rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Most Read</h3>
      </div>
      <div className="space-y-3">
        {articles.map((article, index) => (
          <Link
            key={article.id}
            to={`/article/${article.slug}`}
            className="flex items-start gap-3 group"
          >
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
              {index + 1}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                {article.title}
              </p>
              <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                <Eye className="h-3 w-3" />
                <span>{article.views.toLocaleString()} views</span>
              </div>
            </div>
          </Link>
        ))}
        {articles.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">No articles yet</p>
        )}
      </div>
    </div>
  );
}
