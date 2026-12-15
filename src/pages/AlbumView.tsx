import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Images, Calendar, Building2, Play, Download, X } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface AlbumItem {
  id: string;
  title: string | null;
  caption: string | null;
  media_url: string;
  media_type: string;
  display_order: number;
}

interface Album {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  department_id: string | null;
  cover_image_url: string | null;
  created_at: string;
  departments?: {
    id: string;
    name: string;
    slug: string;
  };
}

export default function AlbumView() {
  const { slug } = useParams<{ slug: string }>();
  const [album, setAlbum] = useState<Album | null>(null);
  const [items, setItems] = useState<AlbumItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<AlbumItem | null>(null);

  useEffect(() => {
    const fetchAlbum = async () => {
      if (!slug) return;

      const { data: albumData } = await supabase
        .from('albums')
        .select(`
          *,
          departments (id, name, slug)
        `)
        .eq('slug', slug)
        .eq('is_published', true)
        .single();

      if (albumData) {
        setAlbum(albumData as Album);

        // Fetch album items
        const { data: itemsData } = await supabase
          .from('album_items')
          .select('*')
          .eq('album_id', albumData.id)
          .order('display_order');

        if (itemsData) {
          setItems(itemsData);
        }
      }

      setIsLoading(false);
    };

    fetchAlbum();
  }, [slug]);

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-4 bg-muted rounded w-2/3" />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-square bg-muted rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!album) {
    return (
      <Layout>
        <div className="container py-16 text-center">
          <Images className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="font-headline text-2xl font-bold mb-2">Album Not Found</h1>
          <p className="text-muted-foreground mb-6">
            This album doesn't exist or is not available.
          </p>
          <Link to="/albums">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Albums
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <>
      <Helmet>
        <title>{album.title} - The Washington Post</title>
        <meta name="description" content={album.description || `View ${album.title} album`} />
      </Helmet>

      <Layout>
        <div className="container py-8">
          {/* Back Link */}
          <Link 
            to="/albums" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Albums
          </Link>

          {/* Album Header */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              {album.departments && (
                <Badge variant="outline">
                  <Building2 className="h-3 w-3 mr-1" />
                  {album.departments.name}
                </Badge>
              )}
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {format(new Date(album.created_at), 'MMMM d, yyyy')}
              </span>
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Images className="h-3 w-3" />
                {items.length} items
              </span>
            </div>
            <h1 className="font-headline text-3xl md:text-4xl font-bold mb-3">
              {album.title}
            </h1>
            {album.description && (
              <p className="text-muted-foreground max-w-2xl">
                {album.description}
              </p>
            )}
          </div>

          {/* Album Grid */}
          {items.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl">
              <Images className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-headline text-xl font-bold mb-2">No Items Yet</h3>
              <p className="text-muted-foreground">
                This album is empty.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="group relative aspect-square bg-muted rounded-lg overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {item.media_type === 'video' ? (
                    <>
                      <video
                        src={item.media_url}
                        className="w-full h-full object-cover"
                        muted
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                          <Play className="h-6 w-6 text-primary fill-primary" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <img
                      src={item.media_url}
                      alt={item.title || 'Album item'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  {item.title && (
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white text-sm font-medium truncate">
                        {item.title}
                      </p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Lightbox Modal */}
        {selectedItem && (
          <div 
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setSelectedItem(null)}
          >
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 p-2 text-white hover:text-primary transition-colors"
            >
              <X className="h-8 w-8" />
            </button>

            <div 
              className="max-w-5xl w-full max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex-1 flex items-center justify-center overflow-hidden">
                {selectedItem.media_type === 'video' ? (
                  <video
                    src={selectedItem.media_url}
                    controls
                    autoPlay
                    className="max-w-full max-h-[80vh] rounded-lg"
                  />
                ) : (
                  <img
                    src={selectedItem.media_url}
                    alt={selectedItem.title || 'Album item'}
                    className="max-w-full max-h-[80vh] object-contain rounded-lg"
                  />
                )}
              </div>

              {(selectedItem.title || selectedItem.caption) && (
                <div className="mt-4 text-center text-white">
                  {selectedItem.title && (
                    <h3 className="font-headline text-xl font-bold">{selectedItem.title}</h3>
                  )}
                  {selectedItem.caption && (
                    <p className="text-white/80 mt-1">{selectedItem.caption}</p>
                  )}
                </div>
              )}

              <div className="mt-4 flex justify-center">
                <a
                  href={selectedItem.media_url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download
                </a>
              </div>
            </div>
          </div>
        )}
      </Layout>
    </>
  );
}
