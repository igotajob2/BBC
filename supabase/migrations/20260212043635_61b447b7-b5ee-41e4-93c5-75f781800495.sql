
-- Create newspaper_subscriptions table
CREATE TABLE public.newspaper_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  subscription_type TEXT NOT NULL DEFAULT 'daily',
  edition_preference TEXT NOT NULL DEFAULT 'morning',
  delivery_method TEXT NOT NULL DEFAULT 'digital',
  duration_months INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.newspaper_subscriptions ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a subscription order
CREATE POLICY "Anyone can create subscription orders"
ON public.newspaper_subscriptions
FOR INSERT
WITH CHECK (true);

-- Admins can manage all subscriptions
CREATE POLICY "Admins can manage subscriptions"
ON public.newspaper_subscriptions
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Add edition_type column to newspapers for variations
ALTER TABLE public.newspapers
ADD COLUMN edition_type TEXT NOT NULL DEFAULT 'standard';

-- Add trigger for updated_at
CREATE TRIGGER update_newspaper_subscriptions_updated_at
BEFORE UPDATE ON public.newspaper_subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
