import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ArticleCard } from './ArticleCard';
import type { Article, Category } from '@/lib/types';
import { getCategoryColor, parseArticles } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CategorySectionProps {
  category: Category;
  limit?: number;
}

export function CategorySection({ category, limit = 4 }: CategorySectionProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      const { data } = await supabase
        .from('articles')
        .select('*, categories(*)')
        .eq('category_id', category.id)
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(limit);

      if (data) {
        setArticles(parseArticles(data));
      }
      setIsLoading(false);
    };

    fetchArticles();
  }, [category.id, limit]);

  if (isLoading) {
    return null;
  }

  // Still show category header even if no articles yet
  if (articles.length === 0) {
    return (
      <section className="py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={cn('w-1 h-8 rounded-full', getCategoryColor(category.slug))} />
            <h2 className="font-headline text-2xl font-bold uppercase tracking-wide">
              {category.name}
            </h2>
          </div>
          <Link
            to={`/category/${category.slug}`}
            className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View All
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <p className="text-muted-foreground text-center py-8">No articles in this category yet.</p>
      </section>
    );
  }

  return (
    <section className="py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={cn('w-1 h-8 rounded-full', getCategoryColor(category.slug))} />
          <h2 className="font-headline text-2xl font-bold uppercase tracking-wide">
            {category.name}
          </h2>
        </div>
        <Link
          to={`/category/${category.slug}`}
          className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          View All
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}
