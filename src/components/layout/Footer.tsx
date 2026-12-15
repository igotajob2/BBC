import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Youtube, Instagram, Mail, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import bbcLogoDark from '@/assets/bbc-logo-dark.svg';
import type { Category } from '@/lib/types';
import { rebrandContent } from '@/lib/rebrand';

const socialIconMap: Record<string, typeof Facebook> = { Facebook, Twitter, YouTube: Youtube, Instagram };

interface FooterContent {
  companyLinks: { name: string; href: string }[];
  legalLinks: { name: string; href: string }[];
  socialLinks: { name: string; href: string }[];
  copyrightText: string;
  tagline: string;
}

const defaultFooter: FooterContent = {
  companyLinks: [
    { name: 'About BBC', href: '/about' },
    { name: 'Contact', href: '/contact' },
    { name: 'Careers', href: '/careers' },
    { name: 'Advertise', href: '/advertise' },
  ],
  legalLinks: [{ name: 'Privacy Policy', href: '/about' }, { name: 'Terms of Service', href: '/about' }],
  socialLinks: [{ name: 'Facebook', href: '#' }, { name: 'Twitter', href: '#' }, { name: 'YouTube', href: '#' }, { name: 'Instagram', href: '#' }],
  copyrightText: '© 2026 BBC. All rights reserved.',
  tagline: 'British Broadcasting Corporation — independent reporting from around the world.',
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
        setFooterContent(rebrandContent({ ...defaultFooter, ...(footerRes.data.content as unknown as FooterContent) }));
      }
    };
    fetchData();
  }, []);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { toast.error('Please enter your email address'); return; }
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success('Thank you for subscribing to BBC News.');
    setEmail('');
    setIsSubmitting(false);
  };

  return (
    <footer className="bg-[#080808] text-white border-t border-gold/30">
      <div className="container py-12 md:py-16">
        <div className="rule-draw h-px w-full bg-gold/40 mb-10" />

        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex flex-col items-start gap-4 mb-5" aria-label="BBC home">
              <img src={bbcLogoDark} alt="BBC" className="h-10 md:h-12 w-auto" />
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">British Broadcasting Corporation</span>
            </Link>
            <p className="text-white/65 text-sm leading-relaxed mb-6 max-w-xs">{footerContent.tagline}</p>
            <div className="flex items-center gap-2">
              {footerContent.socialLinks.map(social => {
                const Icon = socialIconMap[social.name] || Facebook;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 border border-white/20 rounded-sm text-white/70 transition-colors duration-300 hover:border-gold hover:text-gold"
                    aria-label={social.name}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-gold mb-5">Categories</h3>
            <ul className="space-y-2.5">
              {categories.length > 0 ? categories.slice(0, 5).map(category => (
                <li key={category.id}><Link to={`/category/${category.slug}`} className="text-sm text-white/70 hover:text-gold transition-colors">{category.name}</Link></li>
              )) : <li className="text-sm text-white/40">No categories yet</li>}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-gold mb-5">Company</h3>
            <ul className="space-y-2.5">
              {footerContent.companyLinks.map(link => (
                <li key={link.name}><Link to={link.href} className="text-sm text-white/70 hover:text-gold transition-colors">{link.name}</Link></li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-gold mb-5">Stay Updated</h3>
            <p className="text-sm text-white/65 mb-4">The day's reporting, straight to your inbox.</p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <div className="flex gap-0">
                <div className="flex-1 flex items-center gap-2 px-3 py-2 border border-white/20">
                  <Mail className="h-4 w-4 text-white/40 shrink-0" />
                  <Input
                    type="email"
                    placeholder="Your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="flex-1 bg-transparent border-0 text-sm placeholder:text-white/40 focus-visible:ring-0 p-0 h-auto rounded-none"
                  />
                </div>
                <Button type="submit" size="icon" disabled={isSubmitting} className="shrink-0 rounded-none" aria-label="Subscribe">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/45 text-center md:text-left">{footerContent.copyrightText}</p>
            <ul className="flex flex-wrap items-center justify-center gap-5">
              {footerContent.legalLinks.map(link => (
                <li key={link.name}><Link to={link.href} className="text-xs text-white/45 hover:text-gold transition-colors">{link.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
