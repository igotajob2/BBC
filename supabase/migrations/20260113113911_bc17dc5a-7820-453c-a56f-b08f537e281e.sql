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