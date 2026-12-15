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