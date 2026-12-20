-- Run this once in Supabase SQL Editor to store a separate reverse-side product image.
alter table public.products
  add column if not exists back_image_url text;
