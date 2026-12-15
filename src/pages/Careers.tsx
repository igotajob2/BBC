import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Briefcase, MapPin, Clock } from 'lucide-react';
import { useEditablePage } from '@/hooks/useEditablePage';

interface CareersContent {
  heroTitle: string;
  heroDescription: string;
  benefits: { title: string; description: string }[];
  jobs: { title: string; location: string; type: string; department: string; description: string }[];
  ctaTitle: string;
  ctaDescription: string;
}

const defaults: CareersContent = {
  heroTitle: 'Join Our Team',
  heroDescription: 'Be part of a world-class news organization.',
  benefits: [{ title: 'Global Impact', description: 'Your work reaches millions.' }],
  jobs: [],
  ctaTitle: "Don't See Your Role?",
  ctaDescription: "We're always looking for exceptional talent.",
};

export default function Careers() {
  const { content } = useEditablePage<CareersContent>('careers', defaults);

  return (
    <Layout>
      <Helmet>
        <title>Careers - The Washington Post</title>
        <meta name="description" content="Join The Washington Post team." />
      </Helmet>
      <div className="container py-12">
        <div className="text-center mb-12">
          <h1 className="font-headline text-4xl md:text-5xl font-bold text-foreground mb-4">{content.heroTitle}</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">{content.heroDescription}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {content.benefits.map((b, i) => (
            <Card key={i} className="bg-card border-border">
              <CardHeader><CardTitle className="font-headline text-xl">{b.title}</CardTitle></CardHeader>
              <CardContent><p className="text-muted-foreground">{b.description}</p></CardContent>
            </Card>
          ))}
        </div>

        {content.jobs.length > 0 && (
          <>
            <h2 className="font-headline text-3xl font-bold text-foreground mb-6">Open Positions</h2>
            <div className="space-y-4">
              {content.jobs.map((job, i) => (
                <Card key={i} className="bg-card border-border hover:shadow-news-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h3 className="font-headline text-xl font-bold text-foreground mb-2">{job.title}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-2">
                          <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{job.location}</span>
                          <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{job.type}</span>
                          <span className="flex items-center gap-1"><Briefcase className="h-4 w-4" />{job.department}</span>
                        </div>
                        <p className="text-muted-foreground">{job.description}</p>
                      </div>
                      <Button variant="default" className="shrink-0">Apply Now</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        <div className="mt-12 bg-secondary rounded-lg p-8 text-center">
          <h3 className="font-headline text-2xl font-bold text-secondary-foreground mb-4">{content.ctaTitle}</h3>
          <p className="text-secondary-foreground/80 mb-6">{content.ctaDescription}</p>
          <Button variant="default">Submit Your Resume</Button>
        </div>
      </div>
    </Layout>
  );
}
