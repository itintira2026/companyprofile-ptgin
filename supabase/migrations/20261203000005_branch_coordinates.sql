-- ============================================================================
-- Migration: Populate branch coordinates (idempotent) + local service images
-- ============================================================================

update public.branches set latitude = -3.2847476, longitude = 114.5819753 where slug = 'perdagangan' and latitude is null;
update public.branches set latitude = -3.3287142, longitude = 114.6024497 where slug = 'antasari' and latitude is null;
update public.branches set latitude = -3.3198734, longitude = 114.6220278 where slug = 'sungai-lulut' and latitude is null;
update public.branches set latitude = -3.3020166, longitude = 114.5892494 where slug = 'kayutangi' and latitude is null;
update public.branches set latitude = -3.2928772, longitude = 114.6104962 where slug = 'sungai-andai' and latitude is null;
update public.branches set latitude = -3.3070881, longitude = 114.6116710 where slug = 'benua-anyar' and latitude is null;
update public.branches set latitude = -3.3542157, longitude = 114.5977904 where slug = 'gerilya' and latitude is null;
update public.branches set latitude = -3.3299548, longitude = 114.5688274 where slug = 'cempaka-raya' and latitude is null;
update public.branches set latitude = -3.3202618, longitude = 114.5783251 where slug = 'teluk-dalam-bjm' and latitude is null;
update public.branches set latitude = -3.3518937, longitude = 114.6186072 where slug = 'pemurus' and latitude is null;

update public.services
set image_url = '/gadgetgin.png'
where slug = 'gadai-elektronik' and (image_url is null or image_url = '' or image_url like 'https://images.unsplash.com/%');

update public.services
set image_url = '/mobildanmotor.png'
where slug = 'gadai-kendaraan' and (image_url is null or image_url = '' or image_url like 'https://images.unsplash.com/%');
