import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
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
        <title>BBC - Breaking News, World News & Multimedia</title>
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
          <div className="my-8 space-y-8">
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

          <AdvertisementBanner position="home_middle" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 my-8">
            {/* Main Content - Other Categories */}
            <div className="lg:col-span-2 space-y-8">
              {otherCategories.slice(0, 3).map((category) => (
                <CategorySection key={category.id} category={category} />
              ))}
            </div>
            
            {/* Sidebar */}
            <aside className="space-y-6">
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
