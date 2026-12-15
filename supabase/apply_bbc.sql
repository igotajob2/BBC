
-- === 20260109065619_remix_migration_from_pg_dump.sql ===
CREATE EXTENSION IF NOT EXISTS "pg_graphql";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "plpgsql";
CREATE EXTENSION IF NOT EXISTS "supabase_vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";
BEGIN;

--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: app_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.app_role AS ENUM (
    'admin',
    'editor',
    'user'
);


--
-- Name: submission_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.submission_status AS ENUM (
    'pending',
    'approved',
    'rejected'
);


--
-- Name: has_role(uuid, public.app_role); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: advertisements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.advertisements (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    image_url text NOT NULL,
    link_url text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    "position" text DEFAULT 'home_top'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: article_submissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.article_submissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    discord_username text NOT NULL,
    rp_name text NOT NULL,
    title text NOT NULL,
    excerpt text,
    content text NOT NULL,
    category_id uuid,
    attachments text[] DEFAULT '{}'::text[],
    status public.submission_status DEFAULT 'pending'::public.submission_status NOT NULL,
    admin_notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    reviewed_at timestamp with time zone,
    reviewed_by uuid
);


--
-- Name: articles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.articles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    slug text NOT NULL,
    excerpt text,
    content text NOT NULL,
    image_url text,
    category_id uuid,
    is_published boolean DEFAULT false NOT NULL,
    is_breaking boolean DEFAULT false NOT NULL,
    is_featured boolean DEFAULT false NOT NULL,
    author_name text DEFAULT 'AOCNN Staff'::text,
    views integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    published_at timestamp with time zone
);


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: user_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    role public.app_role NOT NULL
);


--
-- Name: advertisements advertisements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.advertisements
    ADD CONSTRAINT advertisements_pkey PRIMARY KEY (id);


--
-- Name: article_submissions article_submissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.article_submissions
    ADD CONSTRAINT article_submissions_pkey PRIMARY KEY (id);


--
-- Name: articles articles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_pkey PRIMARY KEY (id);


--
-- Name: articles articles_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_slug_key UNIQUE (slug);


--
-- Name: categories categories_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_name_key UNIQUE (name);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: categories categories_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_slug_key UNIQUE (slug);


--
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (id);


--
-- Name: user_roles user_roles_user_id_role_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_role_key UNIQUE (user_id, role);


--
-- Name: advertisements update_advertisements_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_advertisements_updated_at BEFORE UPDATE ON public.advertisements FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: articles update_articles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON public.articles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: article_submissions article_submissions_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.article_submissions
    ADD CONSTRAINT article_submissions_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: article_submissions article_submissions_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.article_submissions
    ADD CONSTRAINT article_submissions_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: articles articles_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.articles
    ADD CONSTRAINT articles_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: articles Admins can delete articles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can delete articles" ON public.articles FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: user_roles Admins can delete roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can delete roles" ON public.user_roles FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: article_submissions Admins can delete submissions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can delete submissions" ON public.article_submissions FOR DELETE USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: articles Admins can insert articles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can insert articles" ON public.articles FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: user_roles Admins can insert roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can insert roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: advertisements Admins can manage advertisements; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage advertisements" ON public.advertisements USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: categories Admins can manage categories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can manage categories" ON public.categories TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: articles Admins can update articles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can update articles" ON public.articles FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: user_roles Admins can update roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can update roles" ON public.user_roles FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: article_submissions Admins can update submissions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can update submissions" ON public.article_submissions FOR UPDATE USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: articles Admins can view all articles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all articles" ON public.articles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: user_roles Admins can view all roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: article_submissions Admins can view submissions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Admins can view submissions" ON public.article_submissions FOR SELECT USING (public.has_role(auth.uid(), 'admin'::public.app_role));


--
-- Name: advertisements Advertisements are publicly readable; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Advertisements are publicly readable" ON public.advertisements FOR SELECT USING ((is_active = true));


--
-- Name: article_submissions Anyone can submit articles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can submit articles" ON public.article_submissions FOR INSERT WITH CHECK (true);


--
-- Name: categories Categories are publicly readable; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Categories are publicly readable" ON public.categories FOR SELECT USING (true);


--
-- Name: user_roles First user can become admin; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "First user can become admin" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (((user_id = auth.uid()) AND (NOT (EXISTS ( SELECT 1
   FROM public.user_roles user_roles_1
  WHERE (user_roles_1.role = 'admin'::public.app_role))))));


--
-- Name: articles Published articles are publicly readable; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Published articles are publicly readable" ON public.articles FOR SELECT USING ((is_published = true));


--
-- Name: user_roles Users can view their own roles; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT TO authenticated USING ((user_id = auth.uid()));


--
-- Name: advertisements; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.advertisements ENABLE ROW LEVEL SECURITY;

--
-- Name: article_submissions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.article_submissions ENABLE ROW LEVEL SECURITY;

--
-- Name: articles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

--
-- Name: categories; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

--
-- Name: user_roles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--




COMMIT;
-- === 20260112103917_648c418c-6bbe-4aa0-86ba-d2c5c1dc34c1.sql ===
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
-- === 20260112104818_e639d13d-e411-4766-9134-2612832bcc07.sql ===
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
-- === 20260113113051_d5952423-14ea-417e-b61c-dbe85b147010.sql ===
-- Create admin_logs table for tracking admin actions
CREATE TABLE public.admin_logs (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL,
    user_email text,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id text,
    details jsonb DEFAULT '{}'::jsonb,
    ip_address text,
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on admin_logs
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view logs
CREATE POLICY "Admins can view all logs"
ON public.admin_logs
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can insert logs
CREATE POLICY "Admins can insert logs"
ON public.admin_logs
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Add index for faster queries
CREATE INDEX idx_admin_logs_created_at ON public.admin_logs(created_at DESC);
CREATE INDEX idx_admin_logs_user_id ON public.admin_logs(user_id);
CREATE INDEX idx_admin_logs_entity_type ON public.admin_logs(entity_type);
-- === 20260113113911_bc17dc5a-7820-453c-a56f-b08f537e281e.sql ===
-- Create permissions table for granular access control
CREATE TABLE public.user_permissions (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL UNIQUE,
    is_super_admin boolean NOT NULL DEFAULT false,
    can_manage_users boolean NOT NULL DEFAULT false,
    can_manage_articles boolean NOT NULL DEFAULT true,
    can_manage_categories boolean NOT NULL DEFAULT false,
    can_manage_advertisements boolean NOT NULL DEFAULT false,
    can_manage_polls boolean NOT NULL DEFAULT false,
    can_manage_newspapers boolean NOT NULL DEFAULT false,
    can_manage_live_updates boolean NOT NULL DEFAULT true,
    can_manage_submissions boolean NOT NULL DEFAULT true,
    can_view_logs boolean NOT NULL DEFAULT false,
    can_manage_settings boolean NOT NULL DEFAULT false,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;

-- Only super admins can manage permissions
CREATE POLICY "Super admins can manage all permissions"
ON public.user_permissions
FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.user_permissions up
        WHERE up.user_id = auth.uid() AND up.is_super_admin = true
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.user_permissions up
        WHERE up.user_id = auth.uid() AND up.is_super_admin = true
    )
);

-- Users can view their own permissions
CREATE POLICY "Users can view own permissions"
ON public.user_permissions
FOR SELECT
USING (user_id = auth.uid());

-- Create function to check if user is super admin
CREATE OR REPLACE FUNCTION public.is_super_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_permissions
        WHERE user_id = _user_id AND is_super_admin = true
    )
$$;

-- Create function to check specific permission
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _permission text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    result boolean;
BEGIN
    -- Super admins have all permissions
    IF EXISTS (SELECT 1 FROM public.user_permissions WHERE user_id = _user_id AND is_super_admin = true) THEN
        RETURN true;
    END IF;
    
    -- Check specific permission
    EXECUTE format('SELECT %I FROM public.user_permissions WHERE user_id = $1', _permission)
    INTO result
    USING _user_id;
    
    RETURN COALESCE(result, false);
END;
$$;

-- Add updated_at trigger
CREATE TRIGGER update_user_permissions_updated_at
BEFORE UPDATE ON public.user_permissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
-- === 20260113134734_76dc107c-4bd9-4f1d-808f-ffa371a40133.sql ===
-- Drop existing problematic policies
DROP POLICY IF EXISTS "Super admins can manage all permissions" ON public.user_permissions;
DROP POLICY IF EXISTS "Users can view own permissions" ON public.user_permissions;

-- Create a security definer function to check super admin status (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.check_is_super_admin(check_user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_super_admin FROM public.user_permissions WHERE user_id = check_user_id LIMIT 1),
    false
  );
$$;

-- Recreate policies using the function instead of subquery
-- Users can always view their own permissions
CREATE POLICY "Users can view own permissions"
ON public.user_permissions
FOR SELECT
USING (user_id = auth.uid());

-- Super admins can view all permissions (using function to avoid recursion)
CREATE POLICY "Super admins can view all permissions"
ON public.user_permissions
FOR SELECT
USING (public.check_is_super_admin(auth.uid()));

-- Super admins can insert permissions
CREATE POLICY "Super admins can insert permissions"
ON public.user_permissions
FOR INSERT
WITH CHECK (public.check_is_super_admin(auth.uid()));

-- Super admins can update permissions
CREATE POLICY "Super admins can update permissions"
ON public.user_permissions
FOR UPDATE
USING (public.check_is_super_admin(auth.uid()));

-- Super admins can delete permissions
CREATE POLICY "Super admins can delete permissions"
ON public.user_permissions
FOR DELETE
USING (public.check_is_super_admin(auth.uid()));
-- === 20260113135735_802ad157-665e-4a45-bd23-e43fb3185b32.sql ===
-- Create permissions for staff accounts that don't have them yet
-- Staff 1
INSERT INTO public.user_permissions (user_id, is_super_admin, can_manage_articles, can_manage_categories, can_manage_advertisements, can_manage_polls, can_manage_newspapers, can_manage_live_updates, can_manage_submissions, can_manage_users, can_view_logs, can_manage_settings)
SELECT '4ec180cd-4dfc-49e8-a1aa-62dd6c7218eb', false, true, false, false, false, false, true, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.user_permissions WHERE user_id = '4ec180cd-4dfc-49e8-a1aa-62dd6c7218eb');

-- Staff 2
INSERT INTO public.user_permissions (user_id, is_super_admin, can_manage_articles, can_manage_categories, can_manage_advertisements, can_manage_polls, can_manage_newspapers, can_manage_live_updates, can_manage_submissions, can_manage_users, can_view_logs, can_manage_settings)
SELECT '3849b9a7-f42c-4481-b6da-db8aef56f503', false, true, false, false, false, false, true, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.user_permissions WHERE user_id = '3849b9a7-f42c-4481-b6da-db8aef56f503');

-- Staff 3
INSERT INTO public.user_permissions (user_id, is_super_admin, can_manage_articles, can_manage_categories, can_manage_advertisements, can_manage_polls, can_manage_newspapers, can_manage_live_updates, can_manage_submissions, can_manage_users, can_view_logs, can_manage_settings)
SELECT 'd3e21414-370b-4214-8e01-5cf3f9dc3572', false, true, false, false, false, false, true, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.user_permissions WHERE user_id = 'd3e21414-370b-4214-8e01-5cf3f9dc3572');

-- Give staff accounts the admin role (editors can't access admin panel) - only if users exist
INSERT INTO public.user_roles (user_id, role)
SELECT '4ec180cd-4dfc-49e8-a1aa-62dd6c7218eb', 'admin'
WHERE EXISTS (SELECT 1 FROM auth.users WHERE id = '4ec180cd-4dfc-49e8-a1aa-62dd6c7218eb')
AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = '4ec180cd-4dfc-49e8-a1aa-62dd6c7218eb' AND role = 'admin');

INSERT INTO public.user_roles (user_id, role)
SELECT '3849b9a7-f42c-4481-b6da-db8aef56f503', 'admin'
WHERE EXISTS (SELECT 1 FROM auth.users WHERE id = '3849b9a7-f42c-4481-b6da-db8aef56f503')
AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = '3849b9a7-f42c-4481-b6da-db8aef56f503' AND role = 'admin');

INSERT INTO public.user_roles (user_id, role)
SELECT 'd3e21414-370b-4214-8e01-5cf3f9dc3572', 'admin'
WHERE EXISTS (SELECT 1 FROM auth.users WHERE id = 'd3e21414-370b-4214-8e01-5cf3f9dc3572')
AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = 'd3e21414-370b-4214-8e01-5cf3f9dc3572' AND role = 'admin');
-- === 20260113162941_d2d114fd-05e9-4486-be57-60d7b43af629.sql ===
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
-- === 20260114000548_9a337157-aa70-4300-b883-c9a35222d140.sql ===
-- Delete admin@staff1.com user completely
DELETE FROM auth.users WHERE id = '4ec180cd-4dfc-49e8-a1aa-62dd6c7218eb';
-- === 20260114022932_4f021802-ba8c-449c-970e-78572137c3cd.sql ===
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
-- === 20260114072332_92063a65-95b6-425a-ac19-23d24b244eee.sql ===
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
-- === 20260114080403_be9bf665-6266-44e8-91ef-6d2d75eb4b54.sql ===
-- Add parent_id column to categories for sub-category support
ALTER TABLE public.categories 
ADD COLUMN parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL;

-- Add display_order for category sorting
ALTER TABLE public.categories 
ADD COLUMN display_order integer NOT NULL DEFAULT 0;

-- Add icon column for category icons
ALTER TABLE public.categories 
ADD COLUMN icon text;

-- Add color column for custom category colors
ALTER TABLE public.categories 
ADD COLUMN color text;

-- Create index for parent_id lookups
CREATE INDEX idx_categories_parent_id ON public.categories(parent_id);

-- Create index for ordering
CREATE INDEX idx_categories_display_order ON public.categories(display_order);
-- === 20260114100520_b87fd81c-0994-4d6d-adf1-2415999cd403.sql ===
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
-- === 20260116031851_6612d2e8-5774-4ea3-976b-28533e3c5753.sql ===
-- Create the "News" King Category (parent category)
INSERT INTO public.categories (id, name, slug, description, display_order, parent_id, icon, color)
VALUES (
  gen_random_uuid(),
  'News',
  'news-king',
  'All news categories',
  0,
  NULL,
  'newspaper',
  '#7c3aed'
);

-- Get the News king category ID and update all existing categories to be its children
UPDATE public.categories
SET parent_id = (SELECT id FROM public.categories WHERE slug = 'news-king')
WHERE parent_id IS NULL
AND slug != 'news-king';
-- === 20260116032550_e2b12f40-5e2f-46ff-8549-5323189251dc.sql ===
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
-- === 20260210044819_5bed33da-58f2-4725-aadb-cf46500a05ec.sql ===

-- Drop election-related tables in order (respecting foreign keys)
DROP TABLE IF EXISTS election_votes CASCADE;
DROP TABLE IF EXISTS election_alerts CASCADE;
DROP TABLE IF EXISTS election_settings CASCADE;
DROP TABLE IF EXISTS election_state_results CASCADE;
DROP TABLE IF EXISTS election_candidates CASCADE;
DROP TABLE IF EXISTS election_states CASCADE;
DROP TABLE IF EXISTS elections CASCADE;

-- Drop the election_status enum
DROP TYPE IF EXISTS election_status CASCADE;

-- Add site metadata settings for weather/date/location
INSERT INTO site_settings (key, value) 
VALUES ('site_metadata', '{"city": "Washington, D.C.", "timezone": "America/New_York", "temperatureUnit": "F"}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- === 20260212043635_61b447b7-b5ee-41e4-93c5-75f781800495.sql ===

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

-- === 20260213170501_0d1856b2-691e-48a2-8225-a92d2d646a11.sql ===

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

-- === 20260215040558_9342e0b4-7fc8-4d76-a9af-829abc98192c.sql ===

-- Add new permission columns for banners, albums, and page editor
ALTER TABLE public.user_permissions 
  ADD COLUMN IF NOT EXISTS can_manage_banners boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS can_manage_albums boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS can_manage_pages boolean NOT NULL DEFAULT false;

-- Update RLS policies for homepage_banners to use permission system
DROP POLICY IF EXISTS "Admins can manage banners" ON public.homepage_banners;
CREATE POLICY "Admins can manage banners" ON public.homepage_banners
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE user_permissions.user_id = auth.uid()
      AND (user_permissions.is_super_admin = true OR user_permissions.can_manage_banners = true)
    )
  );

-- Update RLS policies for albums to use new permission (only if tables exist)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name='albums') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins can manage albums" ON public.albums';
    EXECUTE 'CREATE POLICY "Admins can manage albums" ON public.albums FOR ALL USING (
      EXISTS (
        SELECT 1 FROM user_permissions
        WHERE user_permissions.user_id = auth.uid()
        AND (user_permissions.is_super_admin = true OR user_permissions.can_manage_albums = true)
      )
    )';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name='album_items') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins can manage album items" ON public.album_items';
    EXECUTE 'CREATE POLICY "Admins can manage album items" ON public.album_items FOR ALL USING (
      EXISTS (
        SELECT 1 FROM user_permissions
        WHERE user_permissions.user_id = auth.uid()
        AND (user_permissions.is_super_admin = true OR user_permissions.can_manage_albums = true)
      )
    )';
  END IF;
END $$;

-- Update RLS for editable_pages to use new permission
DROP POLICY IF EXISTS "Admins can manage pages" ON public.editable_pages;
CREATE POLICY "Admins can manage pages" ON public.editable_pages
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE user_permissions.user_id = auth.uid()
      AND (user_permissions.is_super_admin = true OR user_permissions.can_manage_pages = true)
    )
  );

-- === 20260314093954_1e3c0905-6dc9-4e0c-a39e-1f3038629669.sql ===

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

-- === supabase/seed_bbc.sql ===
-- BBC content reset + seed
-- Run with a service-role key once the new project credentials are supplied.
-- Admin identity tables (user_roles, user_permissions) are deliberately preserved.

begin;

truncate table
  public.articles,
  public.categories,
  public.editable_pages,
  public.site_settings,
  public.homepage_banners,
  public.live_updates,
  public.live_slides,
  public.live_slides_settings,
  public.polls,
  public.poll_votes,
  public.advertisements,
  public.newspapers,
  public.newspaper_subscriptions,
  public.article_submissions,
  public.election_races,
  public.election_candidates,
  public.election_state_results,
  public.admin_logs,
  public.notification_subscriptions
restart identity cascade;

insert into public.categories (name, slug, description, display_order, icon, color)
values
  ('World News', 'world-news', 'Reporting from across the world', 1, 'globe', '#d4af37'),
  ('Daily News', 'daily-news', 'The day''s essential reporting', 2, 'newspaper', '#0a0a0a'),
  ('Politics', 'politics', 'Power, policy and accountability', 3, 'landmark', '#0a0a0a'),
  ('Economy', 'economy', 'Markets, business and the cost of living', 4, 'chart', '#d4af37'),
  ('Climate and Weather', 'climate-and-weather', 'The changing planet', 5, 'cloud', '#d4af37'),
  ('U.S State', 'u-s-state', 'Reporting from across the United States', 6, 'map', '#0a0a0a'),
  ('Cultures and Traditions', 'cultures-and-traditions', 'Arts, ideas and everyday life', 7, 'palette', '#0a0a0a'),
  ('Opinion', 'opinion', 'Analysis and commentary', 8, 'message', '#d4af37'),
  ('Features', 'features', 'Long-form reporting', 9, 'book', '#d4af37'),
  ('Sponsors', 'sponsors', 'Supported content', 10, 'handshake', '#0a0a0a');

insert into public.site_settings (key, value)
values
  ('design_system', '{
    "primaryColor": "#b8860b",
    "secondaryColor": "#0a0a0a",
    "accentColor": "#d4af37",
    "backgroundColor": "",
    "siteName": "BBC",
    "tagline": "British Broadcasting Corporation",
    "logoUrl": "",
    "headlineFont": "Playfair Display",
    "bodyFont": "Source Sans 3",
    "style": "classic"
  }'::jsonb),
  ('maintenance_mode', '{"enabled": false, "message": "We are currently performing scheduled maintenance.", "allowAdmins": true}'::jsonb);

insert into public.editable_pages (page_key, title, content)
values
  ('header', 'Header', '{"navigationLinks": [
    {"name": "Home", "href": "/"},
    {"name": "Live News", "href": "/live-news"},
    {"name": "Opinion", "href": "/opinion"},
    {"name": "Newspapers", "href": "/newspapers"},
    {"name": "Albums", "href": "/albums"},
    {"name": "Subscribe", "href": "/subscribe"},
    {"name": "About", "href": "/about"},
    {"name": "Contact", "href": "/contact"}
  ]}'::jsonb),
  ('footer', 'Footer', '{
    "companyLinks": [
      {"name": "About BBC", "href": "/about"},
      {"name": "Contact", "href": "/contact"},
      {"name": "Careers", "href": "/careers"},
      {"name": "Advertise", "href": "/advertise"}
    ],
    "legalLinks": [
      {"name": "Privacy Policy", "href": "/about"},
      {"name": "Terms of Service", "href": "/about"}
    ],
    "socialLinks": [
      {"name": "Facebook", "href": "#"},
      {"name": "Twitter", "href": "#"},
      {"name": "YouTube", "href": "#"},
      {"name": "Instagram", "href": "#"}
    ],
    "copyrightText": "Copyright 2026 BBC. All rights reserved.",
    "tagline": "British Broadcasting Corporation - independent reporting from around the world."
  }'::jsonb),
  ('about', 'About BBC', '{
    "heroTitle": "About BBC",
    "heroDescription": "BBC is a leading news organisation delivering accurate, independent reporting to audiences worldwide.",
    "storyTitle": "Our Story",
    "storyParagraphs": ["Founded in 1922 to inform, educate and entertain.", "Today the BBC reports from across the world, on air and online."],
    "stats": [
      {"label": "Years of broadcasting", "value": "100+"},
      {"label": "Countries covered", "value": "180+"},
      {"label": "Languages", "value": "40+"},
      {"label": "Weekly reach", "value": "Global"}
    ],
    "values": [
      {"title": "Accuracy", "description": "We verify every fact."},
      {"title": "Global Reach", "description": "Reporting from every region."},
      {"title": "Diversity", "description": "Voices from across the world."},
      {"title": "Excellence", "description": "Standards that earn trust."}
    ]
  }'::jsonb);

commit;

-- Articles are intentionally left empty: publish real reporting through the
-- admin area rather than seeding invented news stories.



-- === grants (required after schema reset) ===
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all routines in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
