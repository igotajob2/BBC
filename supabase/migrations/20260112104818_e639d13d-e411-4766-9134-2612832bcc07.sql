-- Add content_type and media_url to live_updates for video/image support
ALTER TABLE public.live_updates 
ADD COLUMN content_type TEXT NOT NULL DEFAULT 'text',
ADD COLUMN media_url TEXT;

-- Add position field to polls
ALTER TABLE public.polls
ADD COLUMN position TEXT NOT NULL DEFAULT 'sidebar';

-- Update newspapers to include more formatting options
ALTER TABLE public.newspapers
ADD COLUMN headline TEXT,
ADD COLUMN subheadline TEXT;