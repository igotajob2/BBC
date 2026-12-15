
-- Election races table
CREATE TABLE public.election_races (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  race_type text NOT NULL DEFAULT 'president', -- president, governor, senate, representative
  state_code text NOT NULL DEFAULT 'US',
  district text NULL, -- for representative races
  year integer NOT NULL DEFAULT 2024,
  title text NOT NULL,
  description text NULL,
  status text NOT NULL DEFAULT 'upcoming', -- upcoming, active, called, certified
  is_projection boolean NOT NULL DEFAULT false,
  reporting_percentage numeric(5,2) NOT NULL DEFAULT 0,
  last_updated timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Election candidates table
CREATE TABLE public.election_candidates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  race_id uuid REFERENCES public.election_races(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  party text NOT NULL DEFAULT 'Independent',
  party_color text NOT NULL DEFAULT '#808080',
  votes integer NOT NULL DEFAULT 0,
  vote_percentage numeric(5,2) NOT NULL DEFAULT 0,
  is_winner boolean NOT NULL DEFAULT false,
  is_incumbent boolean NOT NULL DEFAULT false,
  image_url text NULL,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Election state results for map coloring
CREATE TABLE public.election_state_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  race_id uuid REFERENCES public.election_races(id) ON DELETE CASCADE NOT NULL,
  state_code text NOT NULL,
  winning_party text NULL,
  winning_candidate_id uuid REFERENCES public.election_candidates(id) ON DELETE SET NULL,
  margin numeric(5,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending', -- pending, leaning, likely, called
  electoral_votes integer NOT NULL DEFAULT 0,
  total_votes integer NOT NULL DEFAULT 0,
  reporting_percentage numeric(5,2) NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(race_id, state_code)
);

-- RLS
ALTER TABLE public.election_races ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.election_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.election_state_results ENABLE ROW LEVEL SECURITY;

-- Public read
CREATE POLICY "Anyone can read election races" ON public.election_races FOR SELECT USING (true);
CREATE POLICY "Anyone can read election candidates" ON public.election_candidates FOR SELECT USING (true);
CREATE POLICY "Anyone can read election state results" ON public.election_state_results FOR SELECT USING (true);

-- Admin manage
CREATE POLICY "Admins can manage election races" ON public.election_races FOR ALL USING (
  EXISTS (SELECT 1 FROM user_permissions WHERE user_id = auth.uid() AND (is_super_admin = true OR can_manage_settings = true))
);
CREATE POLICY "Admins can manage election candidates" ON public.election_candidates FOR ALL USING (
  EXISTS (SELECT 1 FROM user_permissions WHERE user_id = auth.uid() AND (is_super_admin = true OR can_manage_settings = true))
);
CREATE POLICY "Admins can manage election state results" ON public.election_state_results FOR ALL USING (
  EXISTS (SELECT 1 FROM user_permissions WHERE user_id = auth.uid() AND (is_super_admin = true OR can_manage_settings = true))
);
