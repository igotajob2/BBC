-- Create live_slides table for slideshow content
CREATE TABLE public.live_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slide_order integer NOT NULL DEFAULT 0,
  media_type text NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  media_url text NOT NULL,
  title text,
  caption text,
  duration integer NOT NULL DEFAULT 5000,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create live_slides_settings table for global controls
CREATE TABLE public.live_slides_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'stopped' CHECK (status IN ('running', 'stopped', 'break')),
  auto_advance boolean NOT NULL DEFAULT true,
  default_duration integer NOT NULL DEFAULT 5000,
  break_message text DEFAULT 'Live updates will resume shortly',
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

-- Insert default settings
INSERT INTO public.live_slides_settings (status, auto_advance, default_duration) 
VALUES ('stopped', true, 5000);

-- Enable RLS
ALTER TABLE public.live_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_slides_settings ENABLE ROW LEVEL SECURITY;

-- RLS policies for live_slides
CREATE POLICY "Admins can manage live slides"
ON public.live_slides FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Active live slides are publicly readable"
ON public.live_slides FOR SELECT
USING (is_active = true);

-- RLS policies for live_slides_settings
CREATE POLICY "Admins can manage live slides settings"
ON public.live_slides_settings FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Live slides settings are publicly readable"
ON public.live_slides_settings FOR SELECT
USING (true);

-- Create trigger for updated_at
CREATE TRIGGER update_live_slides_updated_at
BEFORE UPDATE ON public.live_slides
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_live_slides_settings_updated_at
BEFORE UPDATE ON public.live_slides_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_slides;
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_slides_settings;

-- Delete admin@staff1.com user data
DELETE FROM public.user_permissions WHERE user_id = '4ec180cd-7b5d-4ea3-9ac0-a9e4f959b0af';
DELETE FROM public.user_roles WHERE user_id = '4ec180cd-7b5d-4ea3-9ac0-a9e4f959b0af';