import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { FeaturedSection } from '@/components/news/FeaturedSection';
import { FeaturedCarousel } from '@/components/news/FeaturedCarousel';
import { FeaturedCategorySection } from '@/components/news/FeaturedCategorySection';
import { CategorySection } from '@/components/news/CategorySection';
import { AdvertisementBanner } from '@/components/ads/AdvertisementBanner';
import { TrendingWidget } from '@/components/news/TrendingWidget';
import { LiveNewsSection } from '@/components/news/LiveNewsSection';
import { PollWidget } from '@/components/news/PollWidget';
import { DateTimeWidget } from '@/components/news/DateTimeWidget';
import { QuickLinksWidget } from '@/components/news/QuickLinksWidget';
import { MostReadWidget } from '@/components/news/MostReadWidget';
import { HomepageBanner } from '@/components/news/HomepageBanner';
import { WeatherWidget } from '@/components/news/WeatherWidget';
import { NewsletterSignup } from '@/components/news/NewsletterSignup';
import { supabase } from '@/integrations/supabase/client';
import { EditorialHero } from '@/components/news/EditorialHero';
import { assetUrl } from '@/lib/assetUrl';
import type { Category } from '@/lib/types';

const Index = () => {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (data) {
        setCategories(data as Category[]);
      }
    };

    fetchCategories();
  }, []);

  // Filter out featured categories from the regular list
  const featuredSlugs = ['news', 'features', 'sponsors'];
  const otherCategories = categories.filter(cat => !featuredSlugs.includes(cat.slug));

  return (
    <>
      <Helmet>
        <title>BBC - British Broadcasting Corporation | News, Live & Analysis</title>
        <meta name="description" content="BBC delivers breaking news, latest updates, and in-depth coverage of world events, politics, opinion, and more." />
        <meta name="keywords" content="news, breaking news, world news, politics, sports, environment" />
        <link rel="canonical" href="/" />
      </Helmet>

      <Layout>
        <div className="container">
          <EditorialHero />

          <AdvertisementBanner position="home_top" />

          <HomepageBanner />
          
          <LiveNewsSection />
          
          {/* Featured Carousel - Auto-scrolling */}
          <div className="my-6">
            <FeaturedCarousel />
          </div>
          
          <FeaturedSection />

          {/* Featured Category Sections */}
          <div className="reveal-scroll my-8 space-y-8">
            <FeaturedCategorySection 
              categorySlug="news" 
              icon="news" 
              accentColor="bg-gold"
            />
            <FeaturedCategorySection
              categorySlug="features"
              icon="features"
              accentColor="bg-category-sports"
            />
            <FeaturedCategorySection
              categorySlug="sponsors"
              icon="sponsors"
              accentColor="bg-category-daily"
            />
          </div>

          {/* Cinematic field band — one reveal, real photography */}
          <section className="reveal-scroll relative my-10 overflow-hidden border border-border">
            <div className="image-zoom scan-line relative h-[300px] md:h-[400px]">
              <img
                src={assetUrl('/images/city.jpg')}
                alt="City at dusk"
                className="photo-gold h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/45 to-transparent" />
              <div className="absolute inset-0 flex items-center">
                <div className="container">
                  <p className="utility-label !text-gold">From the field / 02</p>
                  <h2 className="news-headline mt-4 max-w-2xl text-4xl text-white md:text-6xl">
                    Every story has a place.
                  </h2>
                  <Link to="/category/world-news" className="rule-link mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
                    World coverage <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <AdvertisementBanner position="home_middle" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 my-8">
            {/* Main Content - Other Categories */}
            <div className="lg:col-span-2 space-y-8">
              {otherCategories.slice(0, 3).map((category) => (
                <CategorySection key={category.id} category={category} />
              ))}
            </div>
            
            {/* Sidebar */}
            <aside className="reveal-scroll space-y-6" style={{ '--delay': '80ms' } as React.CSSProperties}>
              {/* Weather Widget */}
              <WeatherWidget />
              
              {/* Date & Time with User Location */}
              <DateTimeWidget />
              
              
              {/* Newsletter Signup */}
              <NewsletterSignup />
              
              {/* Trending */}
              <TrendingWidget />
              
              {/* Poll */}
              <PollWidget />
              
              {/* Most Read */}
              <MostReadWidget />
              
              {/* Quick Links */}
              <QuickLinksWidget />
            </aside>
          </div>

          {/* Remaining Categories */}
          {otherCategories.slice(3).map((category) => (
            <CategorySection key={category.id} category={category} />
          ))}

          <AdvertisementBanner position="home_bottom" />
        </div>
      </Layout>
    </>
  );
};

export default Index;
