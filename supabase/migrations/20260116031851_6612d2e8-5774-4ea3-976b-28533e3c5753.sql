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