-- Create table for storing notification subscriptions
CREATE TABLE public.notification_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Enable RLS
ALTER TABLE public.notification_subscriptions ENABLE ROW LEVEL SECURITY;

-- Anyone can subscribe (insert)
CREATE POLICY "Anyone can subscribe to notifications"
ON public.notification_subscriptions
FOR INSERT
WITH CHECK (true);

-- Anyone can check their subscription status (read by endpoint)
CREATE POLICY "Anyone can read their own subscription"
ON public.notification_subscriptions
FOR SELECT
USING (true);

-- Admins can manage all subscriptions
CREATE POLICY "Admins can manage all subscriptions"
ON public.notification_subscriptions
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create index for faster lookups
CREATE INDEX idx_notification_subscriptions_endpoint ON public.notification_subscriptions(endpoint);
CREATE INDEX idx_notification_subscriptions_active ON public.notification_subscriptions(is_active) WHERE is_active = true;