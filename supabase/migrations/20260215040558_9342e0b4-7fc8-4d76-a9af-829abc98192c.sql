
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

-- Update RLS policies for albums to use new permission
DROP POLICY IF EXISTS "Admins can manage albums" ON public.albums;
CREATE POLICY "Admins can manage albums" ON public.albums
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE user_permissions.user_id = auth.uid()
      AND (user_permissions.is_super_admin = true OR user_permissions.can_manage_albums = true)
    )
  );

-- Update RLS for album_items
DROP POLICY IF EXISTS "Admins can manage album items" ON public.album_items;
CREATE POLICY "Admins can manage album items" ON public.album_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE user_permissions.user_id = auth.uid()
      AND (user_permissions.is_super_admin = true OR user_permissions.can_manage_albums = true)
    )
  );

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
