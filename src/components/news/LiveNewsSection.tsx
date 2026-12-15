import { useEffect, useState } from 'react';
import { Radio, Play, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import type { LiveUpdate, LiveContentType } from '@/lib/types';
import { format } from 'date-fns';

export const LiveNewsSection = () => {
  const [liveUpdates, setLiveUpdates] = useState<LiveUpdate[]>([]);

  useEffect(() => {
    const fetchLiveUpdates = async () => {
      const { data } = await supabase
        .from('live_updates')
        .select('*')
        .eq('is_active', true)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(5);

      if (data) {
        setLiveUpdates(data.map(item => ({
          ...item,
          content_type: (item.content_type || 'text') as LiveContentType
        })));
      }
    };

    fetchLiveUpdates();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('live_updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'live_updates',
        },
        () => {
          fetchLiveUpdates();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (liveUpdates.length === 0) {
    return null;
  }

  const getContentIcon = (type: LiveContentType) => {
    switch (type) {
      case 'video': return <Play className="h-4 w-4" />;
      case 'image': return <ImageIcon className="h-4 w-4" />;
      case 'embed': return <LinkIcon className="h-4 w-4" />;
      default: return null;
    }
  };

  const renderMedia = (update: LiveUpdate) => {
    if (!update.media_url) return null;

    switch (update.content_type) {
      case 'video':
        return (
          <div className="mt-2 rounded-lg overflow-hidden aspect-video">
            <video 
              src={update.media_url} 
              controls 
              className="w-full h-full object-cover"
              poster={update.media_url.replace(/\.[^.]+$/, '_thumb.jpg')}
            />
          </div>
        );
      case 'image':
        return (
          <div className="mt-2 rounded-lg overflow-hidden">
            <img 
              src={update.media_url} 
              alt={update.title} 
              className="w-full h-auto object-cover max-h-48"
            />
          </div>
        );
      case 'embed':
        return (
          <div className="mt-2 rounded-lg overflow-hidden aspect-video">
            <iframe
              src={update.media_url}
              className="w-full h-full"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Radio className="h-5 w-5 text-destructive" />
            <span className="absolute -top-1 -right-1 h-2 w-2 bg-destructive rounded-full animate-pulse" />
          </div>
          <h2 className="text-lg font-bold text-destructive uppercase tracking-wide">
            Live Updates
          </h2>
        </div>
        <Link 
          to="/live-news" 
          className="text-sm text-destructive hover:underline font-medium"
        >
          View All →
        </Link>
      </div>
      
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {liveUpdates.map((update) => (
          <div
            key={update.id}
            className="bg-background/50 rounded-md p-3 border-l-4 border-destructive"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  {getContentIcon(update.content_type)}
                  <h3 className="font-semibold text-foreground">{update.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{update.content}</p>
                {renderMedia(update)}
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {format(new Date(update.created_at), 'HH:mm')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
