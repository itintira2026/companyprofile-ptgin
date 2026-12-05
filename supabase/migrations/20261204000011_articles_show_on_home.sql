ALTER TABLE public.articles
ADD COLUMN IF NOT EXISTS show_on_home boolean NOT NULL DEFAULT false;

-- Enforce at most 1 featured article on home at the database level
CREATE UNIQUE INDEX IF NOT EXISTS articles_single_show_on_home_idx
ON public.articles ((show_on_home))
WHERE show_on_home = true;

-- Pre-enable the default Promo Up Taksiran article if it exists and is published
UPDATE public.articles
SET show_on_home = false
WHERE show_on_home = true;

UPDATE public.articles
SET show_on_home = true
WHERE slug = 'promo-up-taksiran-spesial-elektronik-dan-kendaraan'
  AND status = 'published';
