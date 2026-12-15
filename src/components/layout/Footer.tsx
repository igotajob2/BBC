import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Youtube, Instagram, Mail, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import wpLogo from '@/assets/wp-logo.png';
import type { Category } from '@/lib/types';

const socialIconMap: Record<string, typeof Facebook> = { Facebook, Twitter, YouTube: Youtube, Instagram };

interface FooterContent {
  companyLinks: { name: string; href: string }[];
  legalLinks: { name: string; href: string }[];
  socialLinks: { name: string; href: string }[];
  copyrightText: string;
  tagline: string;
}

const defaultFooter: FooterContent = {
  companyLinks: [{ name: 'About Us', href: '/about' }, { name: 'Contact', href: '/contact' }, { name: 'Careers', href: '/careers' }, { name: 'Advertise', href: '/advertise' }],
  legalLinks: [{ name: 'Privacy Policy', href: '/about' }, { name: 'Terms of Service', href: '/about' }],
  socialLinks: [{ name: 'Facebook', href: '#' }, { name: 'Twitter', href: '#' }, { name: 'YouTube', href: '#' }, { name: 'Instagram', href: '#' }],
  copyrightText: '© 2024 The Washington Post. All rights reserved.',
  tagline: 'Your trusted source for breaking news and in-depth analysis.',
};

export function Footer() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [footerContent, setFooterContent] = useState<FooterContent>(defaultFooter);

  useEffect(() => {
    const fetchData = async () => {
      const [catRes, footerRes] = await Promise.all([
        supabase.from('categories').select('*').order('name'),
        supabase.from('editable_pages').select('content').eq('page_key', 'footer').single(),
      ]);
      if (catRes.data) setCategories(catRes.data as Category[]);
      if (footerRes.data?.content) {
        setFooterContent({ ...defaultFooter, ...(footerRes.data.content as unknown as FooterContent) });
      }
    };
    fetchData();
  }, []);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { toast.error('Please enter your email address'); return; }
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success('Thank you for subscribing to our newsletter!');
    setEmail('');
    setIsSubmitting(false);
  };

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2 md:gap-3 mb-4">
              <img src={wpLogo} alt="The Washington Post" className="h-8 md:h-10 w-auto" />
              <span className="font-headline text-xl md:text-2xl font-bold text-primary">Washington Post</span>
            </Link>
            <p className="text-secondary-foreground/80 text-sm leading-relaxed mb-4">{footerContent.tagline}</p>
            <div className="flex items-center gap-2 md:gap-3">
              {footerContent.socialLinks.map(social => {
                const Icon = socialIconMap[social.name] || Facebook;
                return (
                  <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="p-2 bg-secondary-foreground/10 rounded-full hover:bg-primary transition-colors" aria-label={social.name}>
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-headline text-base md:text-lg font-semibold mb-3 md:mb-4 text-primary">Categories</h3>
            <ul className="space-y-1.5 md:space-y-2">
              {categories.length > 0 ? categories.slice(0, 5).map(category => (
                <li key={category.id}><Link to={`/category/${category.slug}`} className="text-sm text-secondary-foreground/80 hover:text-primary transition-colors">{category.name}</Link></li>
              )) : <li className="text-sm text-secondary-foreground/60">No categories yet</li>}
            </ul>
          </div>

          <div>
            <h3 className="font-headline text-base md:text-lg font-semibold mb-3 md:mb-4 text-primary">Company</h3>
            <ul className="space-y-1.5 md:space-y-2">
              {footerContent.companyLinks.map(link => (
                <li key={link.name}><Link to={link.href} className="text-sm text-secondary-foreground/80 hover:text-primary transition-colors">{link.name}</Link></li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <h3 className="font-headline text-base md:text-lg font-semibold mb-3 md:mb-4 text-primary">Stay Updated</h3>
            <p className="text-sm text-secondary-foreground/80 mb-3 md:mb-4">Get the latest news delivered to your inbox.</p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <div className="flex gap-2">
                <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-secondary-foreground/10 rounded-md">
                  <Mail className="h-4 w-4 text-secondary-foreground/60 shrink-0" />
                  <Input type="email" placeholder="Your email" value={email} onChange={e => setEmail(e.target.value)} className="flex-1 bg-transparent border-0 text-sm placeholder:text-secondary-foreground/60 focus-visible:ring-0 p-0 h-auto" />
                </div>
                <Button type="submit" size="icon" disabled={isSubmitting} className="shrink-0"><Send className="h-4 w-4" /></Button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-secondary-foreground/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs md:text-sm text-secondary-foreground/60 text-center md:text-left">{footerContent.copyrightText}</p>
            <ul className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
              {footerContent.legalLinks.map(link => (
                <li key={link.name}><Link to={link.href} className="text-xs md:text-sm text-secondary-foreground/60 hover:text-primary transition-colors">{link.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
