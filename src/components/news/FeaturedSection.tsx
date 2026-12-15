import { useEffect, useState } from 'react';
import { TrendingUp, Flame } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { assetUrl } from '@/lib/assetUrl';
import { ArticleCard } from './ArticleCard';
import type { Article } from '@/lib/types';
import { parseArticle, parseArticles } from '@/lib/types';

export function FeaturedSection() {
  const [featuredArticle, setFeaturedArticle] = useState<Article | null>(null);
  const [latestArticles, setLatestArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      const { data: featured } = await supabase
        .from('articles')
        .select('*, categories(*)')
        .eq('is_featured', true)
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (featured) setFeaturedArticle(parseArticle(featured));

      let latestQuery = supabase
        .from('articles')
        .select('*, categories(*)')
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(4);

      if (featured?.id) latestQuery = latestQuery.neq('id', featured.id);
      const { data: latest } = await latestQuery;

      if (latest) setLatestArticles(parseArticles(latest));
      setIsLoading(false);
    };

    fetchArticles();
  }, []);

  if (isLoading) {
    return (
      <section className="py-10" aria-busy="true">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[340px] bg-muted animate-pulse rounded-sm" />
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-muted animate-pulse rounded-sm" />)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="reveal-scroll py-10 md:py-14">
      {/* Header is the single lead of this section. */}
      <div className="reveal mb-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="utility-label mb-3">01 / Lead coverage</p>
            <h2 className="font-headline text-4xl md:text-5xl lg:text-6xl leading-none tracking-tight">
              Top Stories
            </h2>
            <div className="rule-draw mt-5 h-px w-24 bg-gold" />
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <Flame className="h-3.5 w-3.5 text-gold" />
            <span>Trending now</span>
          </div>
        </div>
      </div>

      {/* Grid arrives with the section, not item by item. */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 reveal" style={{ '--delay': '90ms' } as React.CSSProperties}>
        <div className="lg:col-span-2">
          {featuredArticle ? (
            <ArticleCard article={featuredArticle} variant="featured" />
          ) : latestArticles[0] ? (
            <ArticleCard article={latestArticles[0]} variant="featured" />
          ) : (
            <div className="frame-corners image-zoom relative flex min-h-[340px] flex-col justify-between overflow-hidden border border-border bg-card p-6 md:p-10">
              <img
                src={assetUrl('/images/newsroom.jpg')}
                alt="Newsroom"
                className="photo-monochrome absolute inset-0 h-full w-full object-cover opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="relative flex items-center justify-between">
                <span className="utility-label !text-white/60">Lead story</span>
                <TrendingUp className="h-5 w-5 text-gold" />
              </div>
              <div className="relative">
                <p className="font-headline text-3xl md:text-4xl leading-tight max-w-xl text-white">
                  The reporting you need, as it happens.
                </p>
                <p className="utility-label mt-5 !text-gold">No featured articles yet</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3 pb-3 border-b border-border">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-gold">Latest</span>
            <div className="h-px flex-1 bg-gradient-to-r from-gold/40 to-transparent" />
          </div>
          {latestArticles.length > 0 ? (
            (featuredArticle ? latestArticles : latestArticles.slice(1)).slice(0, 4).map(article => (
              <ArticleCard key={article.id} article={article} variant="horizontal" />
            ))
          ) : (
            <div className="border border-border p-5">
              <p className="utility-label">No updates yet</p>
              <p className="text-sm text-muted-foreground mt-2">New stories will appear here as they are published.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
