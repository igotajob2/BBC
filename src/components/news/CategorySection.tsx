import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ArticleCard } from './ArticleCard';
import type { Article, Category } from '@/lib/types';
import { parseArticles } from '@/lib/types';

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

      if (data) setArticles(parseArticles(data));
      setIsLoading(false);
    };
    fetchArticles();
  }, [category.id, limit]);

  if (isLoading) return null;

  return (
    <section className="reveal-scroll py-8">
      <div className="reveal mb-6 flex items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="utility-label mb-2">Section / {category.slug}</p>
          <h2 className="font-headline text-2xl md:text-3xl leading-none">{category.name}</h2>
        </div>
        <Link
          to={`/category/${category.slug}`}
          className="rule-link flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-gold"
        >
          View all <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {articles.length === 0 ? (
        <p className="utility-label py-8 text-center">No articles in this section yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {articles.map(article => <ArticleCard key={article.id} article={article} />)}
        </div>
      )}
    </section>
  );
}
