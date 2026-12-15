
-- Editable pages content
CREATE TABLE public.editable_pages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_by UUID
);

ALTER TABLE public.editable_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read pages" ON public.editable_pages FOR SELECT USING (true);
CREATE POLICY "Admins can manage pages" ON public.editable_pages FOR ALL USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Insert default pages
INSERT INTO public.editable_pages (page_key, title, content) VALUES
('about', 'About Us', '{"heroTitle":"About The Washington Post","heroDescription":"The Washington Post is a leading news organization dedicated to delivering accurate, unbiased, and comprehensive news coverage to audiences worldwide.","storyTitle":"Our Story","storyParagraphs":["Founded with a vision to provide trustworthy news coverage to a global audience, The Washington Post has grown from a small newsroom to one of the most respected names in journalism.","Our team of dedicated journalists, correspondents, and analysts work around the clock to bring you breaking news, in-depth analysis, and exclusive stories from every corner of the globe.","We believe in the power of informed citizens and the essential role that quality journalism plays in democracy."],"stats":[{"label":"Years of Excellence","value":"25+"},{"label":"Countries Covered","value":"180+"},{"label":"Journalists Worldwide","value":"3,000+"},{"label":"Daily Readers","value":"50M+"}],"values":[{"title":"Accuracy","description":"We verify every fact before publication."},{"title":"Global Reach","description":"Our correspondents span every continent."},{"title":"Diversity","description":"We celebrate diverse perspectives and voices."},{"title":"Excellence","description":"Award-winning journalism that sets the standard."}]}'),
('contact', 'Contact Us', '{"heroTitle":"Contact Us","heroDescription":"Have a news tip, question, or feedback? We''d love to hear from you.","contactInfo":[{"label":"Email","value":"contact@washingtonpost.com","href":"mailto:contact@washingtonpost.com"},{"label":"Phone","value":"+1 (555) 123-4567","href":"tel:+15551234567"},{"label":"Address","value":"News Tower, Media City\nNew York, NY 10001"},{"label":"Hours","value":"24/7 Newsroom Operations"}]}'),
('careers', 'Careers', '{"heroTitle":"Join Our Team","heroDescription":"Be part of a world-class news organization passionate about journalism and storytelling.","benefits":[{"title":"Global Impact","description":"Your work reaches millions of viewers worldwide."},{"title":"Innovation First","description":"Work with cutting-edge technology and digital journalism."},{"title":"Growth & Development","description":"Continuous learning opportunities and career advancement."}],"jobs":[{"title":"Senior News Reporter","location":"New York, USA","type":"Full-time","department":"News","description":"Join our award-winning news team."},{"title":"Video Journalist","location":"London, UK","type":"Full-time","department":"Multimedia","description":"Create compelling video content."},{"title":"Data Analyst","location":"Remote","type":"Full-time","department":"Technology","description":"Analyze audience data and trends."}],"ctaTitle":"Don''t See Your Role?","ctaDescription":"We''re always looking for exceptional talent. Send us your resume."}'),
('header', 'Header Navigation', '{"navigationLinks":[{"name":"Home","href":"/"},{"name":"Live News","href":"/live-news"},{"name":"Opinion","href":"/opinion"},{"name":"Newspapers","href":"/newspapers"},{"name":"Albums","href":"/albums"},{"name":"Subscribe","href":"/subscribe"},{"name":"About","href":"/about"},{"name":"Contact","href":"/contact"}]}'),
('footer', 'Footer', '{"companyLinks":[{"name":"About Us","href":"/about"},{"name":"Contact","href":"/contact"},{"name":"Careers","href":"/careers"},{"name":"Advertise","href":"/advertise"}],"legalLinks":[{"name":"Privacy Policy","href":"/about"},{"name":"Terms of Service","href":"/about"},{"name":"Cookie Policy","href":"/about"}],"socialLinks":[{"name":"Facebook","href":"#"},{"name":"Twitter","href":"#"},{"name":"YouTube","href":"#"},{"name":"Instagram","href":"#"}],"copyrightText":"© 2024 The Washington Post. All rights reserved.","tagline":"Your trusted source for breaking news and in-depth analysis."}');

-- Homepage banners
CREATE TABLE public.homepage_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT,
  link_url TEXT,
  button_text TEXT DEFAULT 'Learn More',
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  starts_at TIMESTAMP WITH TIME ZONE,
  ends_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.homepage_banners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active banners" ON public.homepage_banners FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage banners" ON public.homepage_banners FOR ALL USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Delivery tracking for newspaper subscriptions
ALTER TABLE public.newspaper_subscriptions
  ADD COLUMN delivery_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN last_delivered_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN total_deliveries INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN delivery_notes TEXT;
