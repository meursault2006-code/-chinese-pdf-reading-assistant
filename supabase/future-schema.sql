-- Future database foundation for Chinese PDF Reading Assistant.
-- This file is intentionally not required by the app yet.
-- Apply it later when moving localStorage data and usage tracking into Supabase.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  plan text not null default 'free',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pdf_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  page_count integer,
  extracted_sentence_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.sentence_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pdf_document_id uuid references public.pdf_documents(id) on delete set null,
  sentence text not null,
  analysis jsonb not null,
  model text,
  created_at timestamptz not null default now()
);

create table if not exists public.vocabulary_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  chinese text not null,
  pinyin text,
  meaning text,
  part_of_speech text,
  hsk text,
  example_sentence text,
  source_sentence text,
  source_pdf_name text,
  review_status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_name text not null,
  units integer not null default 1,
  metadata jsonb,
  created_at timestamptz not null default now()
);
