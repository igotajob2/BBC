-- Create site_settings table for storing design system and maintenance settings
CREATE TABLE public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read settings (needed for maintenance mode check)
CREATE POLICY "Anyone can read site settings"
ON public.site_settings
FOR SELECT
USING (true);

-- Only admins can update settings
CREATE POLICY "Admins can update site settings"
ON public.site_settings
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can insert site settings"
ON public.site_settings
FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Insert default settings
INSERT INTO public.site_settings (key, value) VALUES
('design_system', '{
  "primaryColor": "#7c3aed",
  "secondaryColor": "#0a0a0a",
  "accentColor": "#a855f7",
  "backgroundColor": "#faf5ff",
  "siteName": "Reuters",
  "tagline": "Your trusted source for breaking news",
  "logoUrl": "",
  "headlineFont": "Oswald",
  "bodyFont": "Source Sans 3",
  "style": "modern"
}'::jsonb),
('maintenance_mode', '{
  "enabled": false,
  "message": "We are currently performing scheduled maintenance. Please check back soon.",
  "allowAdmins": true
}'::jsonb);