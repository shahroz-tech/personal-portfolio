-- ================================================================
-- Run once in Supabase SQL Editor after creating your project.
-- Creates the 3 public-read Storage buckets for Admin uploads.
-- Writes are performed exclusively server-side via SERVICE_ROLE_KEY
-- after verifying the Admin session cookie.
-- ================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('project-screenshots', 'project-screenshots', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
  ('note-covers', 'note-covers', true, 5242880, array['image/png', 'image/jpeg', 'image/webp']),
  ('resumes', 'resumes', true, 10485760, array['application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access for uploaded portfolio assets
drop policy if exists "Public read portfolio assets" on storage.objects;
create policy "Public read portfolio assets"
on storage.objects for select
using (bucket_id in ('project-screenshots', 'note-covers', 'resumes'));
