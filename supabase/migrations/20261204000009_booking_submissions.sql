-- ============================================================================
-- Migration: Booking Submissions Table, RLS & Storage Booking Folder Policy
-- ============================================================================

create table if not exists public.booking_submissions (
	id uuid primary key default gen_random_uuid(),
	request_code text not null,
	customer_name text not null,
	customer_phone text not null,
	customer_email text,
	collateral_category_id integer,
	loan_product_id integer,
	collateral_name text not null,
	collateral_description text,
	estimated_value numeric(15, 2) not null default 0,
	requested_loan_amount numeric(15, 2) not null default 0,
	preferred_branch_id integer,
	branch_name text,
	branch_address text,
	branch_phone text,
	visit_date date,
	visit_time_slot text,
	customer_notes text,
	photo_urls jsonb not null default '[]'::jsonb,
	status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
	admin_notes text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists idx_booking_submissions_status_created
	on public.booking_submissions (status, created_at desc);

create index if not exists idx_booking_submissions_request_code
	on public.booking_submissions (request_code);

drop trigger if exists trg_booking_submissions_updated_at on public.booking_submissions;
create trigger trg_booking_submissions_updated_at
before update on public.booking_submissions
for each row execute function public.set_updated_at();

alter table public.booking_submissions enable row level security;

-- Public guests can submit bookings, but only admins can read/update/delete them
drop policy if exists "booking_submissions_public_insert" on public.booking_submissions;
create policy "booking_submissions_public_insert" on public.booking_submissions
	for insert with check (true);

drop policy if exists "booking_submissions_admin_read" on public.booking_submissions;
create policy "booking_submissions_admin_read" on public.booking_submissions
	for select using (public.is_admin());

drop policy if exists "booking_submissions_admin_update" on public.booking_submissions;
create policy "booking_submissions_admin_update" on public.booking_submissions
	for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "booking_submissions_admin_delete" on public.booking_submissions;
create policy "booking_submissions_admin_delete" on public.booking_submissions
	for delete using (public.is_admin());

-- Allow booking photo uploads specifically into gin-media/bookings/*
drop policy if exists "gin_media_booking_insert" on storage.objects;
create policy "gin_media_booking_insert" on storage.objects
	for insert with check (bucket_id = 'gin-media' and name like 'bookings/%');

grant insert on public.booking_submissions to anon;
grant select, insert, update, delete on public.booking_submissions to authenticated;
