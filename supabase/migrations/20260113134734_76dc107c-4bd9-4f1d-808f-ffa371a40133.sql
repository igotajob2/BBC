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