import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  link_url: string | null;
  button_text: string | null;
}

export function HomepageBanner() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      const now = new Date().toISOString();
      const { data } = await supabase
        .from('homepage_banners')
        .select('id, title, subtitle, image_url, link_url, button_text')
        .eq('is_active', true)
        .or(`starts_at.is.null,starts_at.lte.${now}`)
        .or(`ends_at.is.null,ends_at.gte.${now}`)
        .order('display_order');
      if (data && data.length > 0) setBanners(data as Banner[]);
    };
    fetch();
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrent(c => (c + 1) % banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const banner = banners[current];

  return (
    <div className="relative overflow-hidden rounded-lg my-6">
      <div
        className="relative flex items-center min-h-[200px] md:min-h-[280px] p-8 md:p-12"
        style={{
          background: banner.image_url
            ? `linear-gradient(135deg, hsl(var(--primary) / 0.85), hsl(var(--secondary) / 0.9)), url(${banner.image_url}) center/cover`
            : 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
        }}
      >
        <div className="relative z-10 max-w-2xl">
          <h2 className="font-headline text-2xl md:text-4xl font-bold text-primary-foreground mb-2">
            {banner.title}
          </h2>
          {banner.subtitle && (
            <p className="text-primary-foreground/80 text-lg mb-4">{banner.subtitle}</p>
          )}
          {banner.link_url && (
            <Link to={banner.link_url}>
              <Button variant="secondary" size="lg">
                {banner.button_text || 'Learn More'}
              </Button>
            </Link>
          )}
        </div>

        {banners.length > 1 && (
          <div className="absolute bottom-4 right-4 flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-primary-foreground/80 h-8 w-8" onClick={() => setCurrent(c => (c - 1 + banners.length) % banners.length)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-primary-foreground/80 text-sm">{current + 1}/{banners.length}</span>
            <Button variant="ghost" size="icon" className="text-primary-foreground/80 h-8 w-8" onClick={() => setCurrent(c => (c + 1) % banners.length)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
