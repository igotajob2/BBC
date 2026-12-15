import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { format } from 'date-fns';
import { Clock, Eye, User, ArrowLeft, Bookmark, BookmarkCheck, Share2, MessageSquare, ThumbsUp } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { SocialShare } from '@/components/news/SocialShare';
import { RelatedArticles } from '@/components/news/RelatedArticles';
import { TrendingWidget } from '@/components/news/TrendingWidget';
import { PollWidget } from '@/components/news/PollWidget';
import { ArticleToolbar } from '@/components/news/ArticleToolbar';
import { supabase } from '@/integrations/supabase/client';
import type { Article } from '@/lib/types';
import { getCategoryColor, parseArticle, parseArticles } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const ArticlePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [readingProgress, setReadingProgress] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [likes, setLikes] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const articleRef = useRef<HTMLElement>(null);
  const { toast } = useToast();

  // Reading progress tracker
  const handleScroll = useCallback(() => {
    if (!articleRef.current) return;
    
    const element = articleRef.current;
    const rect = element.getBoundingClientRect();
    const scrollTop = window.scrollY;
    const docHeight = element.offsetHeight;
    const winHeight = window.innerHeight;
    const scrollPercent = scrollTop / (docHeight - winHeight + rect.top + scrollTop);
    
    setReadingProgress(Math.min(Math.max(scrollPercent * 100, 0), 100));
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Check if article is bookmarked and liked
  useEffect(() => {
    if (slug) {
      const bookmarks = JSON.parse(localStorage.getItem('bookmarkedArticles') || '[]');
      setIsBookmarked(bookmarks.includes(slug));
      
      const likedArticles = JSON.parse(localStorage.getItem('likedArticles') || '{}');
      setHasLiked(!!likedArticles[slug]);
      setLikes(likedArticles[slug]?.count || Math.floor(Math.random() * 50) + 5);
    }
  }, [slug]);

  useEffect(() => {
    const fetchArticle = async () => {
      if (!slug) return;

      const { data } = await supabase
        .from('articles')
        .select('*, categories(*)')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();

      if (data) {
        setArticle(parseArticle(data));

        // Increment view count
        await supabase
          .from('articles')
          .update({ views: (data.views || 0) + 1 })
          .eq('id', data.id);

        // Fetch related articles
        if (data.category_id) {
          const { data: related } = await supabase
            .from('articles')
            .select('*, categories(*)')
            .eq('category_id', data.category_id)
            .eq('is_published', true)
            .neq('id', data.id)
            .order('published_at', { ascending: false })
            .limit(3);

          if (related) {
            setRelatedArticles(parseArticles(related));
          }
        }
      }

      setIsLoading(false);
    };

    fetchArticle();
  }, [slug]);

  // Calculate reading time and word count
  const getArticleStats = (content: string) => {
    const wordsPerMinute = 200;
    const textContent = content.replace(/<[^>]*>/g, '');
    const wordCount = textContent.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return { readingTime: `${minutes} min read`, wordCount };
  };

  const toggleBookmark = () => {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarkedArticles') || '[]');
    
    if (isBookmarked) {
      const filtered = bookmarks.filter((s: string) => s !== slug);
      localStorage.setItem('bookmarkedArticles', JSON.stringify(filtered));
      setIsBookmarked(false);
      toast({
        title: 'Bookmark Removed',
        description: 'Article removed from your bookmarks.',
      });
    } else {
      bookmarks.push(slug);
      localStorage.setItem('bookmarkedArticles', JSON.stringify(bookmarks));
      setIsBookmarked(true);
      toast({
        title: 'Article Bookmarked',
        description: 'Article saved to your bookmarks.',
      });
    }
  };

  const handleLike = () => {
    const likedArticles = JSON.parse(localStorage.getItem('likedArticles') || '{}');
    
    if (hasLiked) {
      likedArticles[slug!] = { count: likes - 1, liked: false };
      setLikes(likes - 1);
      setHasLiked(false);
    } else {
      likedArticles[slug!] = { count: likes + 1, liked: true };
      setLikes(likes + 1);
      setHasLiked(true);
      toast({
        title: 'Thanks for your feedback!',
        description: 'You liked this article.',
      });
    }
    
    localStorage.setItem('likedArticles', JSON.stringify(likedArticles));
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article?.title,
          text: article?.excerpt || article?.title,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled share
      }
    }
  };

  if (isLoading) {
    return (
      <Layout showTicker={false}>
        <div className="container py-4 md:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-2">
              <div className="animate-pulse">
                <div className="h-6 w-32 bg-muted rounded mb-4" />
                <div className="h-10 md:h-12 bg-muted rounded mb-4" />
                <div className="h-6 w-64 bg-muted rounded mb-6 md:mb-8" />
                <div className="aspect-video bg-muted rounded-lg mb-6 md:mb-8" />
                <div className="space-y-4">
                  <div className="h-4 bg-muted rounded" />
                  <div className="h-4 bg-muted rounded w-5/6" />
                  <div className="h-4 bg-muted rounded w-4/6" />
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="h-64 bg-muted rounded-lg animate-pulse" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!article) {
    return (
      <Layout showTicker={false}>
        <div className="container py-12 md:py-16 text-center">
          <h1 className="font-headline text-3xl md:text-4xl font-bold mb-4">Article Not Found</h1>
          <p className="text-muted-foreground mb-8">The article you're looking for doesn't exist.</p>
          <Link to="/">
            <Button size="lg">Back to Home</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const categorySlug = article.categories?.slug || '';
  const categoryName = article.categories?.name || 'News';
  const { readingTime, wordCount } = getArticleStats(article.content);

  return (
    <>
      <Helmet>
        <title>{article.title} - The Washington Post</title>
        <meta name="description" content={article.excerpt || article.title} />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={article.excerpt || article.title} />
        {article.image_url && <meta property="og:image" content={article.image_url} />}
        <link rel="canonical" href={`/article/${article.slug}`} />
        <style>{`
          @media print {
            .no-print { display: none !important; }
            .print-only { display: block !important; }
          }
        `}</style>
      </Helmet>

      {/* Reading Progress Bar */}
      <div 
        className="fixed top-0 left-0 h-1 bg-primary z-[100] transition-all duration-150"
        style={{ width: `${readingProgress}%` }}
      />

      <Layout showTicker={false}>
        <div className="container py-4 md:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Main Content */}
            <article ref={articleRef} className="lg:col-span-2">
              {/* Breadcrumb */}
              <div className="mb-4 md:mb-6 no-print">
                <Link
                  to={`/category/${categorySlug}`}
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to {categoryName}
                </Link>
              </div>

              {/* Article header */}
              <header className="mb-6 md:mb-8">
                <div className="flex flex-wrap items-center gap-2 mb-3 md:mb-4">
                  {article.is_breaking && (
                    <span className="inline-block px-3 py-1 bg-breaking text-primary-foreground text-xs md:text-sm font-headline font-bold uppercase tracking-wider rounded animate-pulse">
                      Breaking News
                    </span>
                  )}
                  
                  <Link to={`/category/${categorySlug}`}>
                    <span className={cn(
                      'inline-block px-3 py-1 text-xs md:text-sm font-semibold uppercase tracking-wide rounded text-primary-foreground hover:opacity-90 transition-opacity',
                      getCategoryColor(categorySlug)
                    )}>
                      {categoryName}
                    </span>
                  </Link>
                </div>

                <h1 className="font-headline text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-3 md:mb-4">
                  {article.title}
                </h1>

                {article.excerpt && (
                  <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-4 md:mb-6">
                    {article.excerpt}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 text-sm text-muted-foreground border-y border-border py-4">
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {article.author_name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {format(new Date(article.published_at || article.created_at), 'MMM d, yyyy')}
                    </span>
                    <span className="text-primary font-medium">{readingTime}</span>
                    <span className="text-xs text-muted-foreground">({wordCount.toLocaleString()} words)</span>
                  </div>

                  <div className="flex items-center gap-2 sm:ml-auto no-print">
                    <Button
                      variant={hasLiked ? 'secondary' : 'ghost'}
                      size="sm"
                      onClick={handleLike}
                      className="h-9 gap-1.5"
                      title={hasLiked ? 'Unlike' : 'Like this article'}
                    >
                      <ThumbsUp className={cn('h-4 w-4', hasLiked && 'fill-current')} />
                      <span>{likes}</span>
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggleBookmark}
                      className="h-9 w-9"
                      title={isBookmarked ? 'Remove bookmark' : 'Bookmark article'}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="h-5 w-5 text-primary" />
                      ) : (
                        <Bookmark className="h-5 w-5" />
                      )}
                    </Button>
                    
                    {navigator.share && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleShare}
                        className="h-9 w-9"
                        title="Share article"
                      >
                        <Share2 className="h-5 w-5" />
                      </Button>
                    )}
                  </div>
                </div>
              </header>

              {/* Article Toolbar */}
              <div className="mb-6 no-print">
                <ArticleToolbar 
                  content={article.content} 
                  fontSize={fontSize}
                  onFontSizeChange={setFontSize}
                />
              </div>

              {/* Featured image */}
              {article.image_url && (
                <figure className="mb-6 md:mb-8">
                  <img
                    src={article.image_url}
                    alt={article.title}
                    className="w-full rounded-lg shadow-news-lg"
                    loading="lazy"
                  />
                </figure>
              )}

              {/* Article content - Structured Body Sections */}
              <div className="mb-8 md:mb-12" style={{ fontSize: `${fontSize}px` }}>
                {article.body_sections && article.body_sections.length > 0 ? (
                  article.body_sections.map((section, index) => (
                    <div key={section.id || index} className="mb-6">
                      {section.title && (
                        <h2 className="font-headline text-xl md:text-2xl font-bold mb-3">{section.title}</h2>
                      )}
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap">{section.content}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">{article.content}</p>
                )}

                {/* Video */}
                {article.video_url && (
                  <div className="my-6">
                    <video src={article.video_url} controls className="w-full rounded-lg shadow-md" />
                  </div>
                )}

                {/* Footer */}
                {article.footer && (
                  <div className="mt-8 pt-6 border-t border-border">
                    <p className="text-muted-foreground italic">{article.footer}</p>
                  </div>
                )}

                {/* Attachments */}
                {article.attachments && article.attachments.length > 0 && (
                  <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-semibold mb-3">Attachments</h3>
                    <div className="space-y-2">
                      {article.attachments.map((url, index) => (
                        <a
                          key={index}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-primary hover:underline text-sm"
                        >
                          📎 {url.split('/').pop()}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Article Stats */}
              <div className="flex flex-wrap items-center gap-4 mb-6 py-4 border-t border-border text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4" />
                  {article.views.toLocaleString()} views
                </span>
                <span className="flex items-center gap-1.5">
                  <ThumbsUp className="h-4 w-4" />
                  {likes} likes
                </span>
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4" />
                  0 comments
                </span>
              </div>

              {/* Mobile share */}
              <div className="sm:hidden mb-6 no-print">
                <SocialShare title={article.title} />
              </div>

              {/* Share again at bottom */}
              <div className="border-t border-border pt-6 mb-8 no-print">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="font-headline text-lg font-semibold">Share this article</span>
                  <SocialShare title={article.title} />
                </div>
              </div>

              {/* Poll at article end */}
              <div className="mb-8 lg:hidden no-print">
                <PollWidget position="article_end" />
              </div>

              {/* Related articles */}
              <RelatedArticles articles={relatedArticles} />
            </article>

            {/* Sidebar */}
            <aside className="space-y-6 hidden lg:block no-print">
              <TrendingWidget />
              <PollWidget position="article_end" />
            </aside>
          </div>
        </div>
      </Layout>
    </>
  );
};

export default ArticlePage;