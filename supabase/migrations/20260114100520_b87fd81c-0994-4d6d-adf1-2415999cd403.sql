-- Add new structured content fields to articles table
ALTER TABLE public.articles
ADD COLUMN IF NOT EXISTS body_sections jsonb DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS footer text,
ADD COLUMN IF NOT EXISTS video_url text,
ADD COLUMN IF NOT EXISTS attachments text[] DEFAULT '{}'::text[];

-- Add comment for clarity
COMMENT ON COLUMN public.articles.body_sections IS 'Array of body section objects: [{title: string, content: string}]';
COMMENT ON COLUMN public.articles.footer IS 'Footer text for the article';
COMMENT ON COLUMN public.articles.video_url IS 'Primary video URL for the article';
COMMENT ON COLUMN public.articles.attachments IS 'Array of attachment URLs';