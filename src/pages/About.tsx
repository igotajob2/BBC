import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { Users, Globe, Award, Target } from 'lucide-react';
import { useEditablePage } from '@/hooks/useEditablePage';
import { assetUrl } from '@/lib/assetUrl';

const iconMap: Record<string, typeof Target> = { Accuracy: Target, 'Global Reach': Globe, Diversity: Users, Excellence: Award };

interface AboutContent {
  heroTitle: string;
  heroDescription: string;
  storyTitle: string;
  storyParagraphs: string[];
  stats: { label: string; value: string }[];
  values: { title: string; description: string }[];
}

const defaults: AboutContent = {
  heroTitle: 'About BBC',
  heroDescription: 'BBC is a leading news organization.',
  storyTitle: 'Our Story',
  storyParagraphs: ['Founded with a vision to provide trustworthy news.'],
  stats: [{ label: 'Years of Excellence', value: '25+' }],
  values: [{ title: 'Accuracy', description: 'We verify every fact.' }],
};

const About = () => {
  const { content, isLoading } = useEditablePage<AboutContent>('about', defaults);

  return (
    <>
      <Helmet>
        <title>About Us - BBC</title>
        <meta name="description" content="Learn about BBC." />
        <link rel="canonical" href="/about" />
      </Helmet>
      <Layout showTicker={false}>
        <section className="overflow-hidden bg-secondary text-secondary-foreground">
          <div className="container grid gap-10 py-16 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-24">
            <div className="reveal max-w-3xl">
              <p className="utility-label mb-5 !text-secondary-foreground/55">BBC / About us</p>
              <h1 className="font-headline text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                {content.heroTitle}
              </h1>
              <p className="text-xl text-secondary-foreground/80 leading-relaxed">
                {content.heroDescription}
              </p>
              <div className="rule-draw mt-8 h-px w-24 bg-gold" />
            </div>
            <div
              className="reveal image-zoom relative h-56 overflow-hidden border border-secondary-foreground/15 md:h-80"
              style={{ '--delay': '100ms' } as React.CSSProperties}
            >
              <img src={assetUrl('/images/world.jpg')} alt="World coverage" className="photo-monochrome h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
              <p className="utility-label absolute bottom-4 left-4 !text-white/70">Reporting without borders</p>
            </div>
          </div>
        </section>

        <section className="py-12 border-b border-border">
          <div className="container">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {content.stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="font-headline text-4xl md:text-5xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="font-headline text-3xl md:text-4xl font-bold mb-6">{content.storyTitle}</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  {content.storyParagraphs.map((p, i) => <p key={i}>{p}</p>)}
                </div>
              </div>
              <div className="relative">
                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-gradient-to-br from-primary/20 to-accent/40 flex items-center justify-center">
                  <span className="font-headline text-6xl font-bold gold-text">BBC</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/50">
          <div className="container">
            <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-12">Our Core Values</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {content.values.map((value) => {
                const Icon = iconMap[value.title] || Award;
                return (
                  <div key={value.title} className="bg-card p-6 rounded-lg shadow-news-sm text-center">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mb-4">
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="font-headline text-xl font-bold mb-2">{value.title}</h3>
                    <p className="text-muted-foreground text-sm">{value.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </Layout>
    </>
  );
};

export default About;
