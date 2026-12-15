import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Advertisement } from '@/lib/types';

interface AdvertisementBannerProps {
  position?: string;
}

export function AdvertisementBanner({ position = 'home_top' }: AdvertisementBannerProps) {
  const [ad, setAd] = useState<Advertisement | null>(null);

  useEffect(() => {
    const fetchAd = async () => {
      const { data } = await supabase
        .from('advertisements')
        .select('*')
        .eq('position', position)
        .eq('is_active', true)
        .limit(1)
        .maybeSingle();

      if (data) {
        setAd(data as Advertisement);
      }
    };

    fetchAd();
  }, [position]);

  if (!ad) return null;

  return (
    <div className="w-full py-4">
      <a 
        href={ad.link_url} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block"
      >
        <div className="relative rounded-lg overflow-hidden shadow-news-md bg-muted">
          <img
            src={ad.image_url}
            alt={ad.title}
            className="w-full h-auto object-cover max-h-[200px] md:max-h-[250px]"
          />
          <span className="absolute top-2 right-2 px-2 py-0.5 bg-background/80 text-xs text-muted-foreground rounded">
            Advertisement
          </span>
        </div>
      </a>
    </div>
  );
}
