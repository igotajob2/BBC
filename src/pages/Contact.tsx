import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Mail, Phone, MapPin, Send, Clock } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useEditablePage } from '@/hooks/useEditablePage';
import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(255),
  subject: z.string().min(5).max(200),
  message: z.string().min(10).max(2000),
});

const iconMap: Record<string, typeof Mail> = { Email: Mail, Phone: Phone, Address: MapPin, Hours: Clock };

interface ContactContent {
  heroTitle: string;
  heroDescription: string;
  contactInfo: { label: string; value: string; href?: string }[];
}

const defaults: ContactContent = {
  heroTitle: 'Contact Us',
  heroDescription: "Have a news tip, question, or feedback? We'd love to hear from you.",
  contactInfo: [{ label: 'Email', value: 'contact@washingtonpost.com', href: 'mailto:contact@washingtonpost.com' }],
};

const Contact = () => {
  const { toast } = useToast();
  const { content } = useEditablePage<ContactContent>('contact', defaults);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const result = contactSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach(err => { if (err.path[0]) fieldErrors[err.path[0] as string] = err.message; });
      setErrors(fieldErrors);
      return;
    }
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({ title: 'Message Sent!', description: 'Thank you for contacting us.' });
    setFormData({ name: '', email: '', subject: '', message: '' });
    setIsSubmitting(false);
  };

  return (
    <>
      <Helmet>
        <title>Contact Us - The Washington Post</title>
        <meta name="description" content="Get in touch with The Washington Post." />
        <link rel="canonical" href="/contact" />
      </Helmet>
      <Layout showTicker={false}>
        <div className="container py-12">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="font-headline text-4xl md:text-5xl font-bold mb-4">{content.heroTitle}</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{content.heroDescription}</p>
            </div>
            <div className="grid lg:grid-cols-3 gap-12">
              <div className="lg:col-span-1">
                <div className="bg-secondary text-secondary-foreground rounded-lg p-6 sticky top-24">
                  <h2 className="font-headline text-xl font-bold mb-6">Get in Touch</h2>
                  <div className="space-y-6">
                    {content.contactInfo.map(info => {
                      const Icon = iconMap[info.label] || Mail;
                      return (
                        <div key={info.label} className="flex gap-4">
                          <div className="shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <Icon className="h-5 w-5 text-primary-foreground" />
                          </div>
                          <div>
                            <div className="font-semibold text-primary-foreground">{info.label}</div>
                            {info.href ? (
                              <a href={info.href} className="text-secondary-foreground/80 hover:text-primary-foreground transition-colors whitespace-pre-line">{info.value}</a>
                            ) : (
                              <div className="text-secondary-foreground/80 whitespace-pre-line">{info.value}</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="lg:col-span-2">
                <form onSubmit={handleSubmit} className="bg-card rounded-lg p-6 shadow-news-md">
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium mb-2">Your Name</label>
                      <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" className={errors.name ? 'border-destructive' : ''} />
                      {errors.name && <p className="text-destructive text-sm mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium mb-2">Email Address</label>
                      <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" className={errors.email ? 'border-destructive' : ''} />
                      {errors.email && <p className="text-destructive text-sm mt-1">{errors.email}</p>}
                    </div>
                  </div>
                  <div className="mb-4">
                    <label htmlFor="subject" className="block text-sm font-medium mb-2">Subject</label>
                    <Input id="subject" name="subject" value={formData.subject} onChange={handleChange} placeholder="News tip, feedback, or inquiry" className={errors.subject ? 'border-destructive' : ''} />
                    {errors.subject && <p className="text-destructive text-sm mt-1">{errors.subject}</p>}
                  </div>
                  <div className="mb-6">
                    <label htmlFor="message" className="block text-sm font-medium mb-2">Message</label>
                    <Textarea id="message" name="message" value={formData.message} onChange={handleChange} placeholder="Your message..." rows={6} className={errors.message ? 'border-destructive' : ''} />
                    {errors.message && <p className="text-destructive text-sm mt-1">{errors.message}</p>}
                  </div>
                  <Button type="submit" size="lg" disabled={isSubmitting} className="w-full md:w-auto">
                    {isSubmitting ? 'Sending...' : <><Send className="h-4 w-4 mr-2" />Send Message</>}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
};

export default Contact;
