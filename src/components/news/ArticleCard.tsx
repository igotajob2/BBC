import { useNavigate } from 'react-router-dom';
import { Clock, Eye, User, ArrowRight } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import type { Article } from '@/lib/types';
import { getCategoryColor } from '@/lib/types';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

interface ArticleCardProps {
  article: Article;
  variant?: 'default' | 'featured' | 'compact' | 'horizontal' | 'list';
}

export function ArticleCard({ article, variant = 'default' }: ArticleCardProps) {
  const navigate = useNavigate();
  const categorySlug = article.categories?.slug || '';
  const categoryName = article.categories?.name || 'News';

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    // Increment view count on click
    await supabase
      .from('articles')
      .update({ views: (article.views || 0) + 1 })
      .eq('id', article.id);
    navigate(`/article/${article.slug}`);
  };

  // Calculate reading time
  const getReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const textContent = content.replace(/<[^>]*>/g, '');
    const wordCount = textContent.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} min read`;
  };

  if (variant === 'featured') {
    return (
      <article className="group relative overflow-hidden rounded-xl bg-card shadow-news-md card-hover">
        <a href={`/article/${article.slug}`} onClick={handleClick} className="block">
          <div className="relative aspect-[16/9] md:aspect-[16/10]">
            {article.image_url ? (
              <img
                src={article.image_url}
                alt={article.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-secondary to-muted" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
            
            {/* Breaking badge */}
            {article.is_breaking && (
              <div className="absolute top-3 md:top-4 left-3 md:left-4 px-2 md:px-3 py-1 bg-breaking text-primary-foreground text-xs font-headline font-bold uppercase tracking-wider rounded shadow-breaking animate-pulse">
                Breaking
              </div>
            )}

            {/* Content overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
              <span className={cn(
                'inline-block px-2 py-1 text-xs font-semibold uppercase tracking-wide rounded mb-2 md:mb-3 text-primary-foreground',
                getCategoryColor(categorySlug)
              )}>
                {categoryName}
              </span>
              <h2 className="font-headline text-xl sm:text-2xl md:text-3xl font-bold text-primary-foreground leading-tight mb-2 line-clamp-2">
                {article.title}
              </h2>
              {article.excerpt && (
                <p className="hidden sm:block text-primary-foreground/80 text-sm line-clamp-2 mb-3">
                  {article.excerpt}
                </p>
              )}
              <div className="flex items-center gap-3 md:gap-4 text-primary-foreground/60 text-xs">
                <span className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {article.author_name || 'Staff'}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDistanceToNow(new Date(article.published_at || article.created_at), { addSuffix: true })}
                </span>
                <span className="hidden sm:flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {article.views.toLocaleString()} views
                </span>
              </div>
            </div>
          </div>
        </a>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group flex gap-4 bg-card rounded-lg overflow-hidden shadow-news-sm card-hover p-3">
        <a href={`/article/${article.slug}`} onClick={handleClick} className="shrink-0 w-28 md:w-32">
          <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
            {article.image_url ? (
              <img
                src={article.image_url}
                alt={article.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-secondary to-muted" />
            )}
          </div>
        </a>
        <div className="flex-1 flex flex-col justify-center">
          <span className={cn(
            'inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded mb-1.5 text-primary-foreground w-fit',
            getCategoryColor(categorySlug)
          )}>
            {categoryName}
          </span>
          <a href={`/article/${article.slug}`} onClick={handleClick}>
            <h3 className="font-headline text-sm font-semibold leading-tight mb-1.5 line-clamp-2 group-hover:text-primary transition-colors">
              {article.title}
            </h3>
          </a>
          <div className="flex items-center gap-2 text-muted-foreground text-[10px]">
            <span>{formatDistanceToNow(new Date(article.published_at || article.created_at), { addSuffix: true })}</span>
            <span>•</span>
            <span>{getReadingTime(article.content)}</span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'list') {
    return (
      <article className="group border-b border-border pb-4 last:border-0 last:pb-0">
        <a href={`/article/${article.slug}`} onClick={handleClick} className="flex gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={cn(
                'inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded text-primary-foreground',
                getCategoryColor(categorySlug)
              )}>
                {categoryName}
              </span>
              {article.is_breaking && (
                <span className="px-2 py-0.5 bg-breaking text-primary-foreground text-[10px] font-bold uppercase rounded">
                  Breaking
                </span>
              )}
            </div>
            <h3 className="font-headline text-lg font-semibold leading-tight mb-2 group-hover:text-primary transition-colors">
              {article.title}
            </h3>
            {article.excerpt && (
              <p className="text-muted-foreground text-sm line-clamp-2 mb-2">
                {article.excerpt}
              </p>
            )}
            <div className="flex items-center gap-3 text-muted-foreground text-xs">
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {article.author_name || 'Staff'}
              </span>
              <span>{format(new Date(article.published_at || article.created_at), 'MMM d, yyyy')}</span>
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {article.views.toLocaleString()}
              </span>
            </div>
          </div>
          {article.image_url && (
            <div className="shrink-0 w-32 md:w-40">
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                <img
                  src={article.image_url}
                  alt={article.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </div>
          )}
        </a>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group">
        <a href={`/article/${article.slug}`} onClick={handleClick} className="flex items-start gap-3">
          <span className="text-3xl font-headline font-bold text-muted-foreground/30">
            {String(article.views || 0).padStart(2, '0')}
          </span>
          <div>
            <h4 className="font-headline font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {article.title}
            </h4>
            <span className="text-xs text-muted-foreground mt-1 block">
              {formatDistanceToNow(new Date(article.published_at || article.created_at), { addSuffix: true })}
            </span>
          </div>
        </a>
      </article>
    );
  }

  // Default variant - Enhanced
  return (
    <article className="group bg-card rounded-xl overflow-hidden shadow-news-sm card-hover">
      <a href={`/article/${article.slug}`} onClick={handleClick}>
        <div className="relative aspect-[16/10]">
          {article.image_url ? (
            <img
              src={article.image_url}
              alt={article.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-secondary to-muted" />
          )}
          {article.is_breaking && (
            <div className="absolute top-3 left-3 px-2 py-0.5 bg-breaking text-primary-foreground text-xs font-headline font-bold uppercase tracking-wider rounded animate-pulse">
              Breaking
            </div>
          )}
          {/* Reading time badge */}
          <div className="absolute bottom-3 right-3 px-2 py-1 bg-background/80 backdrop-blur-sm text-xs font-medium rounded">
            {getReadingTime(article.content)}
          </div>
        </div>
      </a>
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className={cn(
            'inline-block px-2 py-0.5 text-xs font-semibold uppercase tracking-wide rounded text-primary-foreground',
            getCategoryColor(categorySlug)
          )}>
            {categoryName}
          </span>
        </div>
        <a href={`/article/${article.slug}`} onClick={handleClick}>
          <h3 className="font-headline text-lg font-semibold leading-tight mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h3>
        </a>
        {article.excerpt && (
          <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center justify-between text-muted-foreground text-xs">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {article.author_name || 'Staff'}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(new Date(article.published_at || article.created_at), { addSuffix: true })}
            </span>
          </div>
          <span className="flex items-center gap-1 text-primary">
            Read
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </article>
  );
}