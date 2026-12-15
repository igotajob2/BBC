import { Helmet } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { TrendingUp, Users, Globe, Target } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

const stats = [
  { icon: Users, value: '50M+', label: 'Monthly Visitors' },
  { icon: Globe, value: '190+', label: 'Countries Reached' },
  { icon: TrendingUp, value: '85%', label: 'Engagement Rate' },
  { icon: Target, value: '24/7', label: 'Live Coverage' },
];

const adFormats = [
  {
    title: 'Display Advertising',
    description: 'High-impact banner ads across our website and mobile platforms.',
    features: ['Homepage takeovers', 'Section sponsorships', 'Responsive formats'],
  },
  {
    title: 'Video Advertising',
    description: 'Pre-roll, mid-roll, and post-roll video ads on our streaming content.',
    features: ['In-stream ads', 'Outstream placements', 'Connected TV'],
  },
  {
    title: 'Native Content',
    description: 'Sponsored articles and branded content that resonates with our audience.',
    features: ['Sponsored stories', 'Brand partnerships', 'Custom content'],
  },
  {
    title: 'Newsletter Sponsorship',
    description: 'Reach our engaged email subscribers with targeted messaging.',
    features: ['Exclusive placements', 'Dedicated sends', 'A/B testing'],
  },
];

export default function Advertise() {
  const [formData, setFormData] = useState({
    company: '',
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: 'Inquiry Submitted',
      description: 'Our advertising team will contact you within 24 hours.',
    });
    setFormData({ company: '', name: '', email: '', phone: '', message: '' });
  };

  return (
    <Layout>
      <Helmet>
        <title>Advertise With The Washington Post</title>
        <meta name="description" content="Partner with The Washington Post to reach millions of engaged viewers worldwide." />
      </Helmet>

      <div className="container py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="font-headline text-4xl md:text-5xl font-bold text-foreground mb-4">
            Advertise With The Washington Post
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Connect your brand with millions of engaged viewers across the globe. 
            Our multi-platform reach delivers results.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, index) => (
            <Card key={index} className="bg-card border-border text-center">
              <CardContent className="pt-6">
                <stat.icon className="h-8 w-8 mx-auto mb-3 text-primary" />
                <div className="font-headline text-3xl font-bold text-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Ad Formats */}
        <h2 className="font-headline text-3xl font-bold text-foreground mb-6">
          Advertising Solutions
        </h2>
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {adFormats.map((format, index) => (
            <Card key={index} className="bg-card border-border">
              <CardHeader>
                <CardTitle className="font-headline text-xl">{format.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{format.description}</p>
                <ul className="space-y-2">
                  {format.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                      <span className="h-1.5 w-1.5 bg-primary rounded-full" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Form */}
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="font-headline text-3xl font-bold text-foreground mb-4">
              Get In Touch
            </h2>
            <p className="text-muted-foreground mb-6">
              Ready to amplify your brand? Fill out the form and our advertising team 
              will create a custom proposal tailored to your goals.
            </p>
            <div className="space-y-4 text-muted-foreground">
              <p><strong className="text-foreground">Email:</strong> advertising@washingtonpost.com</p>
              <p><strong className="text-foreground">Phone:</strong> +1 (555) 123-4567</p>
              <p><strong className="text-foreground">Address:</strong> Washington Post Tower, Washington D.C.</p>
            </div>
          </div>

          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company">Company</Label>
                    <Input
                      id="company"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Your Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Tell us about your campaign</Label>
                  <Textarea
                    id="message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  Submit Inquiry
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
