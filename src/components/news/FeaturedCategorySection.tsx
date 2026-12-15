import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Newspaper, Star, Megaphone } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ArticleCard } from './ArticleCard';
import type { Article, Category } from '@/lib/types';
import { parseArticles } from '@/lib/types';
import { cn } from '@/lib/utils';

interface FeaturedCategorySectionProps {
  categorySlug: string;
  icon?: 'news' | 'features' | 'sponsors';
  accentColor?: string;
}

const icons = {
  news: Newspaper,
  features: Star,
  sponsors: Megaphone,
};

export function FeaturedCategorySection({ 
  categorySlug, 
  icon = 'news',
  accentColor = 'bg-primary'
}: FeaturedCategorySectionProps) {
  const [category, setCategory] = useState<Category | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      // First fetch the category
      const { data: catData } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', categorySlug)
        .maybeSingle();

      if (catData) {
        setCategory(catData as Category);

        // Then fetch articles for this category
        const { data: artData } = await supabase
          .from('articles')
          .select('*, categories(*)')
          .eq('category_id', catData.id)
          .eq('is_published', true)
          .order('published_at', { ascending: false })
          .limit(4);

        if (artData) {
          setArticles(parseArticles(artData));
        }
      }
      setIsLoading(false);
    };

    fetchData();
  }, [categorySlug]);

  const Icon = icons[icon];

  if (isLoading) {
    return (
      <section className="py-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-8 w-8 bg-muted rounded animate-pulse" />
          <div className="h-6 w-32 bg-muted rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="aspect-[16/10] bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (!category || articles.length === 0) {
    return null;
  }

  const mainArticle = articles[0];
  const sideArticles = articles.slice(1, 4);

  return (
    <section className="py-6">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={cn('p-2 rounded-lg', accentColor)}>
            <Icon className="h-5 w-5 text-primary-foreground" />
          </div>
          <h2 className="font-headline text-2xl font-bold">{category.name}</h2>
          <div className={cn('h-1 w-12 rounded-full', accentColor)} />
        </div>
        <Link 
          to={`/category/${category.slug}`}
          className="flex items-center gap-1 text-sm font-medium text-primary hover:underline transition-colors"
        >
          View All
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Article */}
        <div className="lg:col-span-2">
          <ArticleCard article={mainArticle} variant="featured" />
        </div>

        {/* Side Articles */}
        <div className="space-y-4">
          {sideArticles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="horizontal" />
          ))}
        </div>
      </div>
    </section>
  );
}
