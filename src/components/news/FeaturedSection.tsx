import { useEffect, useState } from 'react';
import { TrendingUp, Flame } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ArticleCard } from './ArticleCard';
import type { Article } from '@/lib/types';
import { parseArticle, parseArticles } from '@/lib/types';
import { cn } from '@/lib/utils';

export function FeaturedSection() {
  const [featuredArticle, setFeaturedArticle] = useState<Article | null>(null);
  const [latestArticles, setLatestArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      // Fetch featured article
      const { data: featured } = await supabase
        .from('articles')
        .select('*, categories(*)')
        .eq('is_featured', true)
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (featured) {
        setFeaturedArticle(parseArticle(featured));
      }

      // Fetch latest articles (excluding featured)
      const { data: latest } = await supabase
        .from('articles')
        .select('*, categories(*)')
        .eq('is_published', true)
        .neq('id', featured?.id || '')
        .order('published_at', { ascending: false })
        .limit(4);

      if (latest) {
        setLatestArticles(parseArticles(latest));
      }

      setIsLoading(false);
    };

    fetchArticles();
  }, []);

  if (isLoading) {
    return (
      <section className="py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-muted animate-pulse rounded-xl aspect-[16/9]" />
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-muted animate-pulse rounded-xl h-24" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-6 md:py-8">
      {/* Enhanced Section Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-primary">
              <TrendingUp className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-breaking rounded-full animate-pulse" />
          </div>
          <div>
            <h2 className="font-headline text-2xl md:text-3xl font-bold">
              Top Stories
            </h2>
            <p className="text-sm text-muted-foreground">Breaking news and featured articles</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
          <Flame className="h-4 w-4 text-breaking" />
          <span>Trending Now</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Featured article */}
        <div className="lg:col-span-2">
          {featuredArticle ? (
            <ArticleCard article={featuredArticle} variant="featured" />
          ) : latestArticles[0] ? (
            <ArticleCard article={latestArticles[0]} variant="featured" />
          ) : (
            <div className="bg-card rounded-xl aspect-[16/9] flex items-center justify-center shadow-news-sm">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No featured articles yet</p>
              </div>
            </div>
          )}
        </div>

        {/* Latest articles sidebar */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
            <span className="text-sm font-semibold uppercase tracking-wider text-primary">Latest</span>
            <div className="flex-1 h-px bg-gradient-to-r from-primary/20 to-transparent" />
          </div>
          {(featuredArticle ? latestArticles : latestArticles.slice(1)).slice(0, 4).map((article, index) => (
            <div key={article.id} className="relative">
              {index === 0 && (
                <div className="absolute -left-2 top-0 bottom-0 w-1 rounded-full bg-gradient-to-b from-primary to-accent" />
              )}
              <ArticleCard article={article} variant="horizontal" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
