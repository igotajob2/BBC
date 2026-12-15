import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Newspaper as NewspaperIcon, Calendar, FileText, Download, Eye, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import type { Newspaper } from '@/lib/types';

const Newspapers = () => {
  const [newspapers, setNewspapers] = useState<Newspaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [featuredPaper, setFeaturedPaper] = useState<Newspaper | null>(null);

  useEffect(() => {
    const fetchNewspapers = async () => {
      const { data } = await supabase
        .from('newspapers')
        .select('*')
        .eq('is_published', true)
        .order('edition_date', { ascending: false });

      if (data && data.length > 0) {
        setFeaturedPaper(data[0] as Newspaper);
        setNewspapers(data.slice(1) as Newspaper[]);
      }
      setLoading(false);
    };

    fetchNewspapers();
  }, []);

  return (
    <>
      <Helmet>
        <title>Newspapers - The Washington Post Digital Editions</title>
        <meta name="description" content="Browse and download The Washington Post newspaper editions in digital format" />
      </Helmet>

      <Layout>
        <div className="container py-4 md:py-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 md:mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <NewspaperIcon className="h-6 w-6 md:h-8 md:w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">Digital Newspapers</h1>
                <p className="text-sm md:text-base text-muted-foreground">Download and read our newspaper editions</p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-muted rounded-lg animate-pulse h-96" />
              <div className="grid grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-muted rounded-lg animate-pulse h-44" />
                ))}
              </div>
            </div>
          ) : !featuredPaper && newspapers.length === 0 ? (
            <div className="text-center py-12 md:py-16 bg-card border border-border rounded-lg">
              <NewspaperIcon className="h-12 w-12 md:h-16 md:w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Editions Available</h2>
              <p className="text-muted-foreground">Check back later for new newspaper editions.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Featured Latest Edition */}
              {featuredPaper && (
                <div className="bg-gradient-to-br from-card to-muted border border-border rounded-xl overflow-hidden">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                    {/* Newspaper Preview */}
                    <div className="bg-white p-6 md:p-8 flex flex-col items-center justify-center min-h-[300px] md:min-h-[400px]">
                      <div className="text-[10px] md:text-xs tracking-[0.3em] uppercase text-gray-500 mb-2">
                        {format(new Date(featuredPaper.edition_date), 'EEEE, MMMM d, yyyy')}
                      </div>
                      <div className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-black mb-1">THE WASHINGTON POST</div>
                      <div className="text-sm md:text-base text-gray-600 mb-4">{featuredPaper.title}</div>
                      
                      {featuredPaper.headline && (
                        <div className="text-center border-t border-gray-200 pt-4 max-w-md">
                          <p className="font-serif text-lg md:text-xl font-bold text-black">{featuredPaper.headline}</p>
                          {featuredPaper.subheadline && (
                            <p className="text-sm text-gray-600 italic mt-1">{featuredPaper.subheadline}</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Info Section */}
                       <div className="p-6 md:p-8 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                          <span className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                          Latest Edition
                        </div>
                        {featuredPaper.edition_type && featuredPaper.edition_type !== 'standard' && (
                          <span className="px-2 py-1 bg-accent/10 text-accent text-xs font-medium rounded-full capitalize">
                            {featuredPaper.edition_type}
                          </span>
                        )}
                      </div>
                      
                      <h2 className="text-2xl md:text-3xl font-bold mb-2">{featuredPaper.title}</h2>
                      
                      <p className="text-muted-foreground mb-6">
                        {featuredPaper.headline || 'Read the latest news in our classic newspaper format'}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(featuredPaper.edition_date), 'MMMM d, yyyy')}
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          {featuredPaper.article_ids.length} articles
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <Link to={`/newspaper/${featuredPaper.id}`}>
                          <Button size="lg" className="gap-2">
                            <Eye className="h-4 w-4" />
                            Read Now
                          </Button>
                        </Link>
                        <Link to={`/newspaper/${featuredPaper.id}`}>
                          <Button variant="outline" size="lg" className="gap-2">
                            <Download className="h-4 w-4" />
                            Download PNG
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Past Editions */}
              {newspapers.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl md:text-2xl font-bold">Past Editions</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                    {newspapers.map((newspaper) => (
                      <Link
                        key={newspaper.id}
                        to={`/newspaper/${newspaper.id}`}
                        className="group bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-all hover:border-primary"
                      >
                        {/* Newspaper Preview */}
                        <div className="aspect-[3/4] bg-gradient-to-b from-white to-gray-100 relative flex flex-col items-center justify-center p-4 md:p-6">
                          <div className="text-[8px] md:text-[10px] tracking-[0.2em] uppercase text-gray-500 mb-2">
                            {format(new Date(newspaper.edition_date), 'EEE, MMM d')}
                          </div>
                          <div className="font-serif text-2xl md:text-3xl font-bold text-black mb-1">WP</div>
                          <div className="text-[10px] md:text-xs text-gray-600">{newspaper.title}</div>
                          
                          {newspaper.headline && (
                            <div className="mt-3 text-center border-t border-gray-200 pt-2">
                              <p className="font-serif text-xs font-bold text-black line-clamp-2">{newspaper.headline}</p>
                            </div>
                          )}
                          
                          {/* Overlay on hover */}
                          <div className="absolute inset-0 bg-primary/90 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-primary-foreground font-semibold">Read Edition</span>
                            <ChevronRight className="h-4 w-4 text-primary-foreground" />
                          </div>
                        </div>
                        
                        {/* Info */}
                        <div className="p-3 md:p-4 border-t border-border">
                          <div className="flex items-center justify-between text-xs md:text-sm">
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <Calendar className="h-3 w-3 md:h-4 md:w-4" />
                              {format(new Date(newspaper.edition_date), 'MMM d')}
                            </div>
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <FileText className="h-3 w-3 md:h-4 md:w-4" />
                              {newspaper.article_ids.length}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Layout>
    </>
  );
};

export default Newspapers;