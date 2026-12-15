import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { ArticleCard } from '@/components/news/ArticleCard';
import { supabase } from '@/integrations/supabase/client';
import type { Article, Category } from '@/lib/types';
import { getCategoryColor, parseArticles } from '@/lib/types';
import { cn } from '@/lib/utils';

const CategoryPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!slug) return;

      // Fetch category
      const { data: categoryData } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (categoryData) {
        setCategory(categoryData as Category);

        // Fetch articles for this category
        const { data: articlesData } = await supabase
          .from('articles')
          .select('*, categories(*)')
          .eq('category_id', categoryData.id)
          .eq('is_published', true)
          .order('published_at', { ascending: false });

        if (articlesData) {
          setArticles(parseArticles(articlesData));
        }
      }

      setIsLoading(false);
    };

    fetchData();
  }, [slug]);

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-4 md:py-8">
          <div className="animate-pulse">
            <div className="h-8 md:h-10 w-48 bg-muted rounded mb-6 md:mb-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-muted rounded-lg aspect-[4/3]" />
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!category) {
    return (
      <Layout>
        <div className="container py-12 md:py-16 text-center">
          <h1 className="font-headline text-3xl md:text-4xl font-bold mb-4">Category Not Found</h1>
          <p className="text-muted-foreground">The category you're looking for doesn't exist.</p>
        </div>
      </Layout>
    );
  }

  return (
    <>
      <Helmet>
        <title>{category.name} News - The Washington Post</title>
        <meta name="description" content={category.description || `Latest ${category.name} news and updates from The Washington Post.`} />
        <link rel="canonical" href={`/category/${category.slug}`} />
      </Helmet>

      <Layout>
        <div className="container py-4 md:py-8">
          {/* Category header */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <div className={cn('w-1.5 md:w-2 h-10 md:h-12 rounded-full', getCategoryColor(category.slug))} />
              <h1 className="font-headline text-3xl md:text-4xl lg:text-5xl font-bold uppercase tracking-wide">
                {category.name}
              </h1>
            </div>
            {category.description && (
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl">
                {category.description}
              </p>
            )}
          </div>

          {/* Articles grid */}
          {articles.length > 0 ? (
            <div className="space-y-6 md:space-y-8">
              {/* Featured article - first one */}
              {articles[0] && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                  <ArticleCard
                    article={articles[0]}
                    variant="featured"
                  />
                  {/* Side articles */}
                  <div className="space-y-4">
                    {articles.slice(1, 4).map((article) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        variant="horizontal"
                      />
                    ))}
                  </div>
                </div>
              )}
              
              {/* Remaining articles grid */}
              {articles.length > 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                  {articles.slice(4).map((article) => (
                    <ArticleCard
                      key={article.id}
                      article={article}
                      variant="default"
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 md:py-16 bg-muted/50 rounded-lg">
              <p className="text-muted-foreground text-base md:text-lg">No articles in this category yet.</p>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
};

export default CategoryPage;
