import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Download, Printer, ArrowLeft, Image, Share2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import html2canvas from 'html2canvas';
import type { Newspaper, Article } from '@/lib/types';
import { parseArticles } from '@/lib/types';

const NewspaperView = () => {
  const { id } = useParams<{ id: string }>();
  const [newspaper, setNewspaper] = useState<Newspaper | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchNewspaper = async () => {
      if (!id) return;

      const { data: newspaperData } = await supabase
        .from('newspapers')
        .select('*')
        .eq('id', id)
        .eq('is_published', true)
        .maybeSingle();

      if (newspaperData) {
        setNewspaper(newspaperData as Newspaper);

        // Fetch articles
        if (newspaperData.article_ids?.length > 0) {
          const { data: articlesData } = await supabase
            .from('articles')
            .select('*, categories(*)')
            .in('id', newspaperData.article_ids);

          if (articlesData) {
            setArticles(parseArticles(articlesData));
          }
        }
      }
      setLoading(false);
    };

    fetchNewspaper();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPNG = async () => {
    if (!printRef.current || !newspaper) return;

    setExporting(true);
    toast({
      title: 'Generating Image...',
      description: 'Please wait while we create your newspaper image.',
    });

    try {
      // Force single column for export to prevent blank side
      const element = printRef.current;
      const originalStyle = element.style.cssText;
      element.style.cssText += '; width: 800px;';
      
      // Force all column layouts to single column for capture
      const columnElements = element.querySelectorAll('[style*="column"], .md\\:columns-2');
      const originalColumnStyles: string[] = [];
      columnElements.forEach((el, i) => {
        originalColumnStyles[i] = (el as HTMLElement).style.cssText;
        (el as HTMLElement).style.columnCount = '1';
        (el as HTMLElement).style.columns = 'unset';
      });

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 800,
        windowWidth: 800,
      });

      // Restore original styles
      element.style.cssText = originalStyle;
      columnElements.forEach((el, i) => {
        (el as HTMLElement).style.cssText = originalColumnStyles[i];
      });

      const link = document.createElement('a');
      link.download = `${newspaper.title.replace(/\s+/g, '-').toLowerCase()}-${format(new Date(newspaper.edition_date), 'yyyy-MM-dd')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      toast({
        title: 'Download Complete!',
        description: 'Your newspaper image has been downloaded.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Export Failed',
        description: 'Could not generate the image. Please try again.',
      });
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share && newspaper) {
      try {
        await navigator.share({
          title: newspaper.title,
          text: newspaper.headline || `Check out the ${newspaper.title} newspaper edition`,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="container py-8 md:py-12">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse space-y-4">
              <div className="h-8 w-48 bg-muted rounded" />
              <div className="h-96 bg-muted rounded-lg" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!newspaper) {
    return (
      <Layout>
        <div className="container py-12 md:py-16 text-center">
          <h1 className="text-2xl md:text-3xl font-bold mb-4">Newspaper not found</h1>
          <p className="text-muted-foreground mb-6">This edition may not be published yet.</p>
          <Link to="/newspapers">
            <Button>Browse All Editions</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <>
      <Helmet>
        <title>{newspaper.title} - The Washington Post</title>
        <meta name="description" content={newspaper.headline || `${newspaper.title} newspaper edition`} />
        <style>{`
          @media print {
            body * { visibility: hidden; }
            .newspaper-print, .newspaper-print * { visibility: visible; }
            .newspaper-print { position: absolute; left: 0; top: 0; width: 100%; }
            .no-print { display: none !important; }
          }
        `}</style>
      </Helmet>

      <Layout>
        <div className="container py-4 md:py-8">
          {/* Navigation & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 no-print">
            <Link
              to="/newspapers"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Editions
            </Link>

            <div className="flex flex-wrap gap-2">
              {navigator.share && (
                <Button variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              <Button size="sm" onClick={handleDownloadPNG} disabled={exporting}>
                <Image className="h-4 w-4 mr-2" />
                {exporting ? 'Generating...' : 'Download PNG'}
              </Button>
            </div>
          </div>

          {/* Newspaper Layout */}
          <div ref={printRef} className="newspaper-print bg-white text-black max-w-4xl mx-auto shadow-2xl rounded-lg overflow-hidden">
            {/* Header */}
            <header className="border-b-4 border-double border-black p-4 md:p-6 text-center">
              <div className="text-[10px] md:text-xs tracking-[0.3em] uppercase mb-2">
                {format(new Date(newspaper.edition_date), 'EEEE, MMMM d, yyyy')}
              </div>
              <h1 className="font-serif text-4xl md:text-6xl font-bold tracking-tight mb-2">THE WASHINGTON POST</h1>
              <div className="text-xs md:text-sm tracking-wide uppercase">{newspaper.title}</div>
              <div className="border-t border-black mt-3 md:mt-4 pt-2 flex justify-between text-[10px] md:text-xs">
                <span>VOL. CXXIII No. {Math.floor(Math.random() * 999) + 1}</span>
                <span>DIGITAL EDITION</span>
                <span>Since 1851</span>
              </div>
            </header>

            {/* Headlines */}
            {(newspaper.headline || newspaper.subheadline) && (
              <div className="border-b-2 border-black p-3 md:p-4 text-center">
                {newspaper.headline && (
                  <h2 className="font-serif text-2xl md:text-4xl font-bold mb-2">{newspaper.headline}</h2>
                )}
                {newspaper.subheadline && (
                  <p className="text-sm md:text-lg italic">{newspaper.subheadline}</p>
                )}
              </div>
            )}

            {/* Main Content - Newspaper Grid */}
            <div className="p-4 md:p-6">
              {articles.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No articles in this edition</p>
              ) : (
                <div className="md:columns-2 gap-6 space-y-4" style={{ columnRule: '1px solid #ccc' }}>
                  {articles.map((article, index) => (
                    <article 
                      key={article.id} 
                      className={`break-inside-avoid mb-4 md:mb-6 ${index === 0 ? 'md:column-span-all' : ''}`}
                    >
                      {/* Featured article gets special treatment */}
                      {index === 0 ? (
                        <div className="border-b-2 border-black pb-4 mb-4">
                          <h2 className="font-serif text-xl md:text-3xl font-bold leading-tight mb-3">
                            {article.title}
                          </h2>
                          {article.image_url && (
                            <div className="md:float-right md:ml-4 mb-3 md:mb-2 md:w-1/2">
                              <img 
                                src={article.image_url} 
                                alt={article.title}
                                className="w-full grayscale rounded"
                                crossOrigin="anonymous"
                              />
                              <p className="text-[10px] md:text-xs italic text-center mt-1">Photo: The Washington Post</p>
                            </div>
                          )}
                          {article.excerpt && (
                            <p className="font-serif text-base md:text-lg italic mb-3">{article.excerpt}</p>
                          )}
                          <p className="text-[10px] md:text-xs uppercase tracking-wide mb-2">
                            By {article.author_name} | {article.published_at && format(new Date(article.published_at), 'MMM d, yyyy')}
                          </p>
                          <div 
                            className="font-serif text-sm md:text-base text-justify leading-relaxed first-letter:text-4xl md:first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-2"
                            dangerouslySetInnerHTML={{ 
                              __html: article.content.substring(0, 800) + (article.content.length > 800 ? '...' : '') 
                            }}
                          />
                          <Link 
                            to={`/article/${article.slug}`}
                            className="text-xs text-blue-800 hover:underline mt-2 inline-block"
                          >
                            Continue reading online →
                          </Link>
                        </div>
                      ) : (
                        <div className="border-b border-gray-300 pb-4">
                          <h3 className="font-serif text-lg md:text-xl font-bold leading-tight mb-2">
                            {article.title}
                          </h3>
                          {article.image_url && (
                            <img 
                              src={article.image_url} 
                              alt={article.title}
                              className="w-full grayscale mb-2 rounded"
                              crossOrigin="anonymous"
                            />
                          )}
                          <p className="text-[10px] md:text-xs uppercase tracking-wide text-gray-600 mb-1">
                            By {article.author_name}
                          </p>
                          {article.excerpt && (
                            <p className="font-serif text-xs md:text-sm italic mb-2">{article.excerpt}</p>
                          )}
                          <div 
                            className="font-serif text-xs md:text-sm text-justify leading-relaxed"
                            dangerouslySetInnerHTML={{ 
                              __html: article.content.substring(0, 300) + (article.content.length > 300 ? '...' : '') 
                            }}
                          />
                          <Link 
                            to={`/article/${article.slug}`}
                            className="text-[10px] md:text-xs text-blue-800 hover:underline mt-1 inline-block"
                          >
                            Read more →
                          </Link>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <footer className="border-t-2 border-black p-3 md:p-4 text-center text-[10px] md:text-xs bg-gray-50">
              <p>© {new Date().getFullYear()} The Washington Post. All Rights Reserved.</p>
              <p className="mt-1">Digital Edition • Visit washingtonpost.com for more</p>
            </footer>
          </div>
        </div>
      </Layout>
    </>
  );
};

export default NewspaperView;