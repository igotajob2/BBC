import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { getCategoryColor } from '@/lib/types';
import type { Article } from '@/lib/types';

interface RelatedArticlesProps {
  articles: Article[];
}

export function RelatedArticles({ articles }: RelatedArticlesProps) {
  if (articles.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-border pt-8">
      <h2 className="font-headline text-2xl font-bold uppercase tracking-wide mb-6">
        Related Stories
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {articles.map((article) => {
          const categorySlug = article.categories?.slug || '';
          const categoryName = article.categories?.name;
          
          return (
            <Link
              key={article.id}
              to={`/article/${article.slug}`}
              className="group"
            >
              <div className="relative aspect-[16/10] rounded-lg overflow-hidden mb-3">
                {article.image_url ? (
                  <img
                    src={article.image_url}
                    alt={article.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-secondary to-muted" />
                )}
                {categoryName && (
                  <div className="absolute top-2 left-2">
                    <span className={cn(
                      'px-2 py-1 text-xs font-semibold uppercase tracking-wide rounded text-primary-foreground',
                      getCategoryColor(categorySlug)
                    )}>
                      {categoryName}
                    </span>
                  </div>
                )}
              </div>
              <h3 className="font-headline font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                {article.title}
              </h3>
            </Link>
          );
        })}
      </div>
    </section>
  );
}