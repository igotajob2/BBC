import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, TrendingUp, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  author_name: string | null;
  image_url: string | null;
  published_at: string | null;
  created_at: string;
  views: number;
  category_id: string | null;
}

const OpinionEditorial = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOpinionArticles = async () => {
      // Fetch articles from "opinion" or "editorial" categories
      const { data: categories } = await supabase
        .from('categories')
        .select('id')
        .in('slug', ['opinion', 'editorial', 'opinions', 'editorials', 'op-ed']);

      const categoryIds = (categories || []).map(c => c.id);

      let query = supabase
        .from('articles')
        .select('id, title, slug, excerpt, author_name, image_url, published_at, created_at, views, category_id')
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(20);

      if (categoryIds.length > 0) {
        query = query.in('category_id', categoryIds);
      }

      const { data } = await query;
      setArticles((data || []) as Article[]);
      setLoading(false);
    };

    fetchOpinionArticles();
  }, []);

  return (
    <>
      <Helmet>
        <title>Opinion & Editorial - The Washington Post</title>
        <meta name="description" content="Read the latest opinion pieces, editorials, and commentary from The Washington Post." />
      </Helmet>

      <Layout>
        <div className="min-h-screen bg-background">
          {/* Header */}
          <div className="bg-secondary text-secondary-foreground">
            <div className="container py-10">
              <div className="flex items-center gap-3 mb-4">
                <MessageSquare className="h-8 w-8 text-primary" />
                <Badge variant="outline" className="text-primary border-primary">
                  OPINION & EDITORIAL
                </Badge>
              </div>
              <h1 className="font-headline text-4xl md:text-5xl font-black mb-3">
                Opinions & Editorials
              </h1>
              <p className="text-secondary-foreground/80 text-lg max-w-2xl">
                Thought-provoking commentary, analysis, and perspectives from our columnists and guest contributors.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="container py-8">
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6 space-y-4">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-6 bg-muted rounded w-full" />
                      <div className="h-4 bg-muted rounded w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : articles.length === 0 ? (
              <div className="text-center py-16">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h2 className="text-2xl font-bold mb-2">No Opinion Pieces Yet</h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Check back soon for thought-provoking commentary and editorial perspectives.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((article) => (
                  <Link key={article.id} to={`/article/${article.slug}`}>
                    <Card className="h-full card-hover group border-l-4 border-l-primary/50 hover:border-l-primary transition-all">
                      {article.image_url && (
                        <div className="aspect-video overflow-hidden">
                          <img
                            src={article.image_url}
                            alt={article.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <CardContent className="p-5">
                        {article.author_name && (
                          <p className="text-sm font-semibold text-primary mb-2">
                            {article.author_name}
                          </p>
                        )}
                        <h3 className="font-headline text-lg font-bold mb-2 group-hover:text-primary transition-colors line-clamp-3">
                          {article.title}
                        </h3>
                        {article.excerpt && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {article.excerpt}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(article.published_at || article.created_at), 'MMM d, yyyy')}
                          </span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            {article.views} views
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </Layout>
    </>
  );
};

export default OpinionEditorial;