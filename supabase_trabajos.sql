-- Create the 'trabajos' table to store dental work records
create table
  public.trabajos (
    id uuid not null default gen_random_uuid (),
    title character varying not null,
    description text null,
    image_cid character varying not null,
    created_at timestamp with time zone not null default now(),
    constraint trabajos_pkey primary key (id)
  ) tablespace pg_default;

-- Setup Row Level Security (RLS) policies
alter table public.trabajos enable row level security;

-- Allow public read access to all rows
create policy "Allow public read access" on public.trabajos
  for select
  to public
  using (true);

-- Allow authenticated users to insert rows
create policy "Allow authenticated inserts" on public.trabajos
  for insert
  to authenticated
  with check (true);

-- Allow authenticated users to delete rows
create policy "Allow authenticated deletes" on public.trabajos
  for delete
  to authenticated
  using (true);
