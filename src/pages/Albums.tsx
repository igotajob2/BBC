import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Images, Calendar, Building2 } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface Department {
  id: string;
  name: string;
  slug: string;
  color: string | null;
}

interface Album {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  department_id: string | null;
  cover_image_url: string | null;
  is_featured: boolean;
  created_at: string;
  departments?: Department;
  item_count?: number;
}

export default function Albums() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      // Fetch departments
      const { data: deptData } = await supabase
        .from('departments')
        .select('*')
        .eq('is_active', true)
        .order('display_order');

      if (deptData) {
        setDepartments(deptData);
      }

      // Fetch published albums with department info
      const { data: albumData } = await supabase
        .from('albums')
        .select(`
          *,
          departments (id, name, slug, color)
        `)
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (albumData) {
        // Get item counts for each album
        const albumsWithCounts = await Promise.all(
          albumData.map(async (album) => {
            const { count } = await supabase
              .from('album_items')
              .select('*', { count: 'exact', head: true })
              .eq('album_id', album.id);
            return { ...album, item_count: count || 0 };
          })
        );
        setAlbums(albumsWithCounts as Album[]);
      }

      setIsLoading(false);
    };

    fetchData();
  }, []);

  const filteredAlbums = selectedDepartment === 'all'
    ? albums
    : albums.filter(a => a.department_id === selectedDepartment);

  const featuredAlbums = albums.filter(a => a.is_featured);

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-card rounded-xl overflow-hidden animate-pulse">
                <div className="aspect-video bg-muted" />
                <div className="p-4 space-y-3">
                  <div className="h-5 bg-muted rounded w-3/4" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <>
      <Helmet>
        <title>Photo & Video Albums - The Washington Post</title>
        <meta name="description" content="Browse photo and video albums from various departments" />
      </Helmet>

      <Layout>
        <div className="container py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-headline text-3xl md:text-4xl font-bold mb-2">
              Albums
            </h1>
            <p className="text-muted-foreground">
              Browse photo and video albums from our departments
            </p>
          </div>

          {/* Featured Albums */}
          {featuredAlbums.length > 0 && (
            <section className="mb-12">
              <h2 className="font-headline text-xl font-bold mb-4 flex items-center gap-2">
                <Images className="h-5 w-5 text-primary" />
                Featured Albums
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredAlbums.slice(0, 3).map((album) => (
                  <Link 
                    key={album.id} 
                    to={`/albums/${album.slug}`}
                    className="group"
                  >
                    <div className="bg-card rounded-xl overflow-hidden shadow-news-sm hover:shadow-news-lg transition-all">
                      <div className="aspect-video relative overflow-hidden">
                        {album.cover_image_url ? (
                          <img
                            src={album.cover_image_url}
                            alt={album.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-muted flex items-center justify-center">
                            <Images className="h-12 w-12 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute top-3 right-3">
                          <Badge variant="secondary" className="bg-primary text-primary-foreground">
                            Featured
                          </Badge>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-headline font-bold text-lg group-hover:text-primary transition-colors">
                          {album.title}
                        </h3>
                        {album.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                            {album.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                          {album.departments && (
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {album.departments.name}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Images className="h-3 w-3" />
                            {album.item_count} items
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Department Tabs */}
          <Tabs value={selectedDepartment} onValueChange={setSelectedDepartment}>
            <TabsList className="mb-6 flex-wrap h-auto gap-1">
              <TabsTrigger value="all">All Departments</TabsTrigger>
              {departments.map((dept) => (
                <TabsTrigger key={dept.id} value={dept.id}>
                  {dept.name}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={selectedDepartment} className="mt-0">
              {filteredAlbums.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl">
                  <Images className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-headline text-xl font-bold mb-2">No Albums Yet</h3>
                  <p className="text-muted-foreground">
                    Check back later for new albums.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredAlbums.map((album) => (
                    <Link 
                      key={album.id} 
                      to={`/albums/${album.slug}`}
                      className="group"
                    >
                      <div className="bg-card rounded-xl overflow-hidden shadow-news-sm hover:shadow-news-lg transition-all h-full">
                        <div className="aspect-video relative overflow-hidden">
                          {album.cover_image_url ? (
                            <img
                              src={album.cover_image_url}
                              alt={album.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-muted flex items-center justify-center">
                              <Images className="h-10 w-10 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="font-headline font-bold group-hover:text-primary transition-colors line-clamp-2">
                            {album.title}
                          </h3>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(album.created_at), 'MMM d, yyyy')}
                            </span>
                            <span className="flex items-center gap-1">
                              <Images className="h-3 w-3" />
                              {album.item_count}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </Layout>
    </>
  );
}
