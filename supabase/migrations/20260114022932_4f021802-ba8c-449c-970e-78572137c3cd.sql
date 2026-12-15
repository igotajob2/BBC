-- Create election tracker tables

-- Election status enum
CREATE TYPE public.election_status AS ENUM ('pending', 'active', 'called', 'recount', 'certified');

-- States table with electoral votes
CREATE TABLE public.election_states (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  abbreviation TEXT NOT NULL UNIQUE,
  electoral_votes INTEGER NOT NULL DEFAULT 0,
  region TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Elections table (e.g., 2024 Presidential)
CREATE TABLE public.elections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  year INTEGER NOT NULL,
  type TEXT NOT NULL DEFAULT 'presidential',
  is_active BOOLEAN NOT NULL DEFAULT false,
  total_electoral_votes INTEGER NOT NULL DEFAULT 538,
  votes_to_win INTEGER NOT NULL DEFAULT 270,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Candidates table
CREATE TABLE public.election_candidates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  election_id UUID NOT NULL REFERENCES public.elections(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  party TEXT NOT NULL,
  party_color TEXT NOT NULL DEFAULT '#666666',
  image_url TEXT,
  is_incumbent BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- State results table
CREATE TABLE public.election_state_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  election_id UUID NOT NULL REFERENCES public.elections(id) ON DELETE CASCADE,
  state_id UUID NOT NULL REFERENCES public.election_states(id) ON DELETE CASCADE,
  status election_status NOT NULL DEFAULT 'pending',
  percent_reporting NUMERIC(5,2) NOT NULL DEFAULT 0,
  winner_candidate_id UUID REFERENCES public.election_candidates(id),
  is_called BOOLEAN NOT NULL DEFAULT false,
  called_at TIMESTAMP WITH TIME ZONE,
  is_battleground BOOLEAN NOT NULL DEFAULT false,
  is_flipped BOOLEAN NOT NULL DEFAULT false,
  historical_party TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(election_id, state_id)
);

-- Candidate votes per state
CREATE TABLE public.election_votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  state_result_id UUID NOT NULL REFERENCES public.election_state_results(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES public.election_candidates(id) ON DELETE CASCADE,
  vote_count INTEGER NOT NULL DEFAULT 0,
  vote_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(state_result_id, candidate_id)
);

-- Election alerts/breaking news
CREATE TABLE public.election_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  election_id UUID NOT NULL REFERENCES public.elections(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT,
  state_id UUID REFERENCES public.election_states(id),
  candidate_id UUID REFERENCES public.election_candidates(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  priority INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Election settings for customization
CREATE TABLE public.election_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  election_id UUID NOT NULL REFERENCES public.elections(id) ON DELETE CASCADE UNIQUE,
  show_popular_vote BOOLEAN NOT NULL DEFAULT true,
  show_exit_polls BOOLEAN NOT NULL DEFAULT false,
  show_county_maps BOOLEAN NOT NULL DEFAULT false,
  show_historical_comparison BOOLEAN NOT NULL DEFAULT true,
  auto_update_interval INTEGER NOT NULL DEFAULT 30,
  break_message TEXT,
  projection_disclaimer TEXT DEFAULT 'Projections are based on available data and are subject to change.',
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.election_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.elections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.election_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.election_state_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.election_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.election_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.election_settings ENABLE ROW LEVEL SECURITY;

-- Public read policies (election data should be publicly viewable)
CREATE POLICY "Election states are publicly readable" ON public.election_states FOR SELECT USING (true);
CREATE POLICY "Elections are publicly readable" ON public.elections FOR SELECT USING (true);
CREATE POLICY "Candidates are publicly readable" ON public.election_candidates FOR SELECT USING (true);
CREATE POLICY "State results are publicly readable" ON public.election_state_results FOR SELECT USING (true);
CREATE POLICY "Votes are publicly readable" ON public.election_votes FOR SELECT USING (true);
CREATE POLICY "Active alerts are publicly readable" ON public.election_alerts FOR SELECT USING (is_active = true);
CREATE POLICY "Settings are publicly readable" ON public.election_settings FOR SELECT USING (true);

-- Admin write policies (using has_role function)
CREATE POLICY "Admins can manage election states" ON public.election_states FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can manage elections" ON public.elections FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can manage candidates" ON public.election_candidates FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can manage state results" ON public.election_state_results FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can manage votes" ON public.election_votes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can manage alerts" ON public.election_alerts FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can manage settings" ON public.election_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Triggers for updated_at
CREATE TRIGGER update_elections_updated_at BEFORE UPDATE ON public.elections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_election_state_results_updated_at BEFORE UPDATE ON public.election_state_results
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_election_votes_updated_at BEFORE UPDATE ON public.election_votes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_election_settings_updated_at BEFORE UPDATE ON public.election_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.election_state_results;
ALTER PUBLICATION supabase_realtime ADD TABLE public.election_votes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.election_alerts;

-- Insert all 50 states + DC with electoral votes
INSERT INTO public.election_states (name, abbreviation, electoral_votes, region) VALUES
('Alabama', 'AL', 9, 'South'),
('Alaska', 'AK', 3, 'West'),
('Arizona', 'AZ', 11, 'West'),
('Arkansas', 'AR', 6, 'South'),
('California', 'CA', 54, 'West'),
('Colorado', 'CO', 10, 'West'),
('Connecticut', 'CT', 7, 'Northeast'),
('Delaware', 'DE', 3, 'Northeast'),
('District of Columbia', 'DC', 3, 'Northeast'),
('Florida', 'FL', 30, 'South'),
('Georgia', 'GA', 16, 'South'),
('Hawaii', 'HI', 4, 'West'),
('Idaho', 'ID', 4, 'West'),
('Illinois', 'IL', 19, 'Midwest'),
('Indiana', 'IN', 11, 'Midwest'),
('Iowa', 'IA', 6, 'Midwest'),
('Kansas', 'KS', 6, 'Midwest'),
('Kentucky', 'KY', 8, 'South'),
('Louisiana', 'LA', 8, 'South'),
('Maine', 'ME', 4, 'Northeast'),
('Maryland', 'MD', 10, 'Northeast'),
('Massachusetts', 'MA', 11, 'Northeast'),
('Michigan', 'MI', 15, 'Midwest'),
('Minnesota', 'MN', 10, 'Midwest'),
('Mississippi', 'MS', 6, 'South'),
('Missouri', 'MO', 10, 'Midwest'),
('Montana', 'MT', 4, 'West'),
('Nebraska', 'NE', 5, 'Midwest'),
('Nevada', 'NV', 6, 'West'),
('New Hampshire', 'NH', 4, 'Northeast'),
('New Jersey', 'NJ', 14, 'Northeast'),
('New Mexico', 'NM', 5, 'West'),
('New York', 'NY', 28, 'Northeast'),
('North Carolina', 'NC', 16, 'South'),
('North Dakota', 'ND', 3, 'Midwest'),
('Ohio', 'OH', 17, 'Midwest'),
('Oklahoma', 'OK', 7, 'South'),
('Oregon', 'OR', 8, 'West'),
('Pennsylvania', 'PA', 19, 'Northeast'),
('Rhode Island', 'RI', 4, 'Northeast'),
('South Carolina', 'SC', 9, 'South'),
('South Dakota', 'SD', 3, 'Midwest'),
('Tennessee', 'TN', 11, 'South'),
('Texas', 'TX', 40, 'South'),
('Utah', 'UT', 6, 'West'),
('Vermont', 'VT', 3, 'Northeast'),
('Virginia', 'VA', 13, 'South'),
('Washington', 'WA', 12, 'West'),
('West Virginia', 'WV', 4, 'South'),
('Wisconsin', 'WI', 10, 'Midwest'),
('Wyoming', 'WY', 3, 'West');