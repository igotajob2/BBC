import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Search as SearchIcon } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ArticleCard } from '@/components/news/ArticleCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import type { Article } from '@/lib/types';
import { parseArticles } from '@/lib/types';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(query);
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const searchArticles = async () => {
      if (!query.trim()) {
        setArticles([]);
        return;
      }

      setIsLoading(true);

      const { data } = await supabase
        .from('articles')
        .select('*, categories(*)')
        .eq('is_published', true)
        .or(`title.ilike.%${query}%,excerpt.ilike.%${query}%,content.ilike.%${query}%`)
        .order('published_at', { ascending: false });

      if (data) {
        setArticles(parseArticles(data));
      }

      setIsLoading(false);
    };

    searchArticles();
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: searchQuery });
  };

  return (
    <>
      <Helmet>
        <title>{query ? `Search: ${query}` : 'Search'} - The Washington Post</title>
        <meta name="description" content="Search The Washington Post for breaking news, latest updates, and in-depth coverage." />
      </Helmet>

      <Layout showTicker={false}>
        <div className="container py-8">
          {/* Search header */}
          <div className="max-w-2xl mx-auto mb-12">
            <h1 className="font-headline text-4xl font-bold text-center mb-6">
              Search News
            </h1>
            <form onSubmit={handleSearch} className="flex gap-3">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search for news..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 text-lg"
                />
              </div>
              <Button type="submit" size="lg" className="h-12">
                Search
              </Button>
            </form>
          </div>

          {/* Results */}
          {query && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-headline text-xl">
                  {isLoading ? (
                    'Searching...'
                  ) : (
                    <>
                      {articles.length} result{articles.length !== 1 ? 's' : ''} for "{query}"
                    </>
                  )}
                </h2>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="bg-muted animate-pulse rounded-lg aspect-[4/3]" />
                  ))}
                </div>
              ) : articles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {articles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-muted/50 rounded-lg">
                  <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg text-muted-foreground">No articles found for "{query}"</p>
                  <p className="text-sm text-muted-foreground mt-2">Try different keywords</p>
                </div>
              )}
            </div>
          )}
        </div>
      </Layout>
    </>
  );
};

export default SearchPage;
