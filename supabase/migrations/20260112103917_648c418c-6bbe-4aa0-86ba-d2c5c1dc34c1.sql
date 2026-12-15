-- Create live_updates table for live news
CREATE TABLE public.live_updates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  priority INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.live_updates ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Live updates are publicly readable" 
ON public.live_updates 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage live updates" 
ON public.live_updates 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::public.app_role));

-- Create newspapers table
CREATE TABLE public.newspapers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  edition_date DATE NOT NULL DEFAULT CURRENT_DATE,
  article_ids UUID[] NOT NULL DEFAULT '{}',
  cover_image_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.newspapers ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Published newspapers are publicly readable" 
ON public.newspapers 
FOR SELECT 
USING (is_published = true);

CREATE POLICY "Admins can manage newspapers" 
ON public.newspapers 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::public.app_role));

-- Create polls table for engagement
CREATE TABLE public.polls (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]',
  is_active BOOLEAN NOT NULL DEFAULT true,
  ends_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.polls ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Active polls are publicly readable" 
ON public.polls 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage polls" 
ON public.polls 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::public.app_role));

-- Create poll_votes table
CREATE TABLE public.poll_votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  poll_id UUID NOT NULL REFERENCES public.polls(id) ON DELETE CASCADE,
  option_index INTEGER NOT NULL,
  voter_ip TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.poll_votes ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can vote" 
ON public.poll_votes 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Votes are publicly readable" 
ON public.poll_votes 
FOR SELECT 
USING (true);

-- Add triggers for updated_at
CREATE TRIGGER update_live_updates_updated_at
BEFORE UPDATE ON public.live_updates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_newspapers_updated_at
BEFORE UPDATE ON public.newspapers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_updates;