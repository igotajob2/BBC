import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { Radio, Play, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { LiveUpdate, LiveContentType } from '@/lib/types';
import { format } from 'date-fns';

const LiveNews = () => {
  const [liveUpdates, setLiveUpdates] = useState<LiveUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLiveUpdates = async () => {
      const { data } = await supabase
        .from('live_updates')
        .select('*')
        .eq('is_active', true)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false });

      if (data) {
        setLiveUpdates(data.map(item => ({
          ...item,
          content_type: (item.content_type || 'text') as LiveContentType
        })));
      }
      setLoading(false);
    };

    fetchLiveUpdates();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('live_updates_page')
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

  const getContentIcon = (type: LiveContentType) => {
    switch (type) {
      case 'video': return <Play className="h-5 w-5 text-primary" />;
      case 'image': return <ImageIcon className="h-5 w-5 text-primary" />;
      case 'embed': return <LinkIcon className="h-5 w-5 text-primary" />;
      default: return null;
    }
  };

  const renderMedia = (update: LiveUpdate) => {
    if (!update.media_url) return null;

    switch (update.content_type) {
      case 'video':
        return (
          <div className="mt-4 rounded-lg overflow-hidden aspect-video max-w-2xl">
            <video 
              src={update.media_url} 
              controls 
              className="w-full h-full object-cover"
            />
          </div>
        );
      case 'image':
        return (
          <div className="mt-4 rounded-lg overflow-hidden max-w-2xl">
            <img 
              src={update.media_url} 
              alt={update.title} 
              className="w-full h-auto object-cover"
            />
          </div>
        );
      case 'embed':
        return (
          <div className="mt-4 rounded-lg overflow-hidden aspect-video max-w-2xl">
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
    <>
      <Helmet>
        <title>Live News - The Washington Post</title>
        <meta name="description" content="Real-time news updates and live coverage from The Washington Post" />
      </Helmet>

      <Layout>
        <div className="container py-4 md:py-8">
          <div className="flex items-center gap-3 mb-6 md:mb-8">
            <div className="relative">
              <Radio className="h-6 w-6 md:h-8 md:w-8 text-destructive" />
              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 md:h-3 md:w-3 bg-destructive rounded-full animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">Live News</h1>
              <p className="text-sm md:text-base text-muted-foreground">Real-time updates as they happen</p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Loading...</div>
          ) : liveUpdates.length === 0 ? (
            <div className="text-center py-12 bg-card border border-border rounded-lg">
              <Radio className="h-10 w-10 md:h-12 md:w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No live updates at the moment</p>
            </div>
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-3 md:left-4 top-0 bottom-0 w-0.5 bg-border" />
              
              <div className="space-y-4 md:space-y-6">
                {liveUpdates.map((update, index) => (
                  <div key={update.id} className="relative pl-10 md:pl-12">
                    {/* Timeline dot */}
                    <div className={`absolute left-1 md:left-2 w-4 h-4 md:w-5 md:h-5 rounded-full border-4 ${
                      index === 0 ? 'bg-destructive border-destructive/30' : 'bg-primary border-primary/30'
                    }`} />
                    
                    <div className="bg-card border border-border rounded-lg p-4 md:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 md:gap-4 mb-2">
                        <div className="flex items-center gap-2">
                          {getContentIcon(update.content_type)}
                          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {update.content_type}
                          </span>
                        </div>
                        <time className="text-xs md:text-sm text-muted-foreground">
                          {format(new Date(update.created_at), 'MMM d, yyyy • HH:mm')}
                        </time>
                      </div>
                      
                      <h2 className="text-lg md:text-xl font-bold text-foreground mb-2">{update.title}</h2>
                      <p className="text-sm md:text-base text-muted-foreground">{update.content}</p>
                      
                      {renderMedia(update)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
};

export default LiveNews;
