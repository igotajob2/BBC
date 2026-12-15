import { useEffect, useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { parseArticles, type Article } from '@/lib/types';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';

export function FeaturedCarousel() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const fetchFeaturedArticles = async () => {
      const { data } = await supabase
        .from('articles')
        .select('*')
        .eq('is_published', true)
        .eq('is_featured', true)
        .order('published_at', { ascending: false })
        .limit(8);

      if (data) {
        setArticles(parseArticles(data));
      }
      setIsLoading(false);
    };

    fetchFeaturedArticles();
  }, []);

  const nextSlide = useCallback(() => {
    if (articles.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % articles.length);
  }, [articles.length]);

  const prevSlide = useCallback(() => {
    if (articles.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + articles.length) % articles.length);
  }, [articles.length]);

  // Auto-advance carousel
  useEffect(() => {
    if (isPaused || articles.length <= 1) return;

    intervalRef.current = setInterval(() => {
      nextSlide();
    }, 4000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPaused, articles.length, nextSlide]);

  if (isLoading) {
    return (
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-xl p-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-48 mb-4"></div>
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex-shrink-0 w-72 h-48 bg-muted rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (articles.length === 0) return null;

  return (
    <div 
      className="relative bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-xl p-4 md:p-6 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
          <span className="w-2 h-6 bg-primary rounded-full"></span>
          Featured Stories
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={prevSlide}
            className="h-8 w-8 rounded-full bg-background/80 hover:bg-background shadow-sm"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={nextSlide}
            className="h-8 w-8 rounded-full bg-background/80 hover:bg-background shadow-sm"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Carousel Container */}
      <div ref={containerRef} className="relative overflow-hidden">
        <div 
          className="flex transition-transform duration-500 ease-out gap-4"
          style={{ 
            transform: `translateX(-${currentIndex * (100 / Math.min(articles.length, 4))}%)`,
          }}
        >
          {/* Duplicate articles for seamless loop effect */}
          {[...articles, ...articles].map((article, idx) => (
            <Link
              key={`${article.id}-${idx}`}
              to={`/article/${article.slug}`}
              className="flex-shrink-0 w-[calc(100%-1rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-0.75rem)] group"
            >
              <div className="relative h-48 md:h-56 rounded-lg overflow-hidden shadow-lg border border-border/50 transition-transform duration-300 group-hover:scale-[1.02] group-hover:shadow-xl">
                {/* Image */}
                <div className="absolute inset-0">
                  {article.image_url ? (
                    <img
                      src={article.image_url}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                      <span className="text-4xl font-headline text-primary/30">
                        {article.title.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>
                
                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  {article.is_breaking && (
                    <span className="inline-block px-2 py-0.5 bg-destructive text-destructive-foreground text-xs font-bold rounded mb-2 animate-pulse">
                      BREAKING
                    </span>
                  )}
                  <h3 className="font-headline text-sm md:text-base font-bold text-white line-clamp-2 mb-2 group-hover:text-primary-foreground transition-colors">
                    {article.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-white/70">
                    <Clock className="h-3 w-3" />
                    <span>
                      {article.published_at 
                        ? format(new Date(article.published_at), 'MMM d, yyyy')
                        : 'Just now'}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Progress Indicators */}
      <div className="flex justify-center gap-1.5 mt-4">
        {articles.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentIndex 
                ? 'w-6 bg-primary' 
                : 'w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}