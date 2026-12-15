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