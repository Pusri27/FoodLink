-- Create a table for user profiles (donors and recipients)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  role text not null check (role in ('donor', 'recipient', 'courier', 'admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Common Fields
  name text, -- Business Name or Organization Name
  
  -- Donor Specific Fields
  business_category text,
  business_address text,
  tax_id text,
  surplus_types text[], -- array of surplus food types
  pickup_start text,
  pickup_end text,
  avatar text,
  permit_url text,
  
  -- Recipient Specific Fields
  registration_number text,
  mission_statement text,
  coverage_area text,
  population_served text,
  cold_storage_available boolean,
  ambient_capacity text,
  daily_recipient_count integer
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Create policies
create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

create policy "Anyone can insert a profile." on public.profiles
  for insert with check (true);

create policy "Users can update their own profile." on public.profiles
  for update using (auth.uid() = id);

-- Create a table for user-submitted reviews
create table public.reviews (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  role text not null,
  type text not null check (type in ('donor', 'recipient')),
  rating integer not null check (rating >= 1 and rating <= 5),
  text text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.reviews enable row level security;

-- Create policies so that anyone can read reviews, and anyone can write reviews
create policy "Reviews are viewable by everyone." on public.reviews
  for select using (true);

create policy "Anyone can insert a review." on public.reviews
  for insert with check (true);

-- Create a table for articles
create table public.articles (
  id uuid default gen_random_uuid() primary key,
  category text not null,
  tag_icon text not null,
  tag_class text not null,
  tag_label text,
  title text not null,
  description text not null,
  content text,
  read_time text not null,
  image text,
  col_span text,
  is_special boolean default false,
  text_only boolean default false,
  views integer default 0,
  total_read_duration integer default 0,
  read_duration_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.articles enable row level security;

-- Create policies so that anyone can read articles, and anyone can write articles (to allow client seeding)
create policy "Articles are viewable by everyone." on public.articles
  for select using (true);

create policy "Anyone can insert an article." on public.articles
  for insert with check (true);

create policy "Anyone can update an article." on public.articles
  for update using (true) with check (true);

-- Create a table for newsletter subscribers
create table public.newsletter_subscribers (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.newsletter_subscribers enable row level security;

-- Create select and insert policies
create policy "Anyone can subscribe to newsletter." on public.newsletter_subscribers
  for insert with check (true);


-- Create a table for contact messages
create table public.contact_messages (
  id uuid default gen_random_uuid() primary key,
  first_name text not null,
  last_name text not null,
  email text not null,
  inquiry_type text not null,
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.contact_messages enable row level security;

-- Create policies so that anyone can insert a contact message
create policy "Anyone can insert a contact message." on public.contact_messages
  for insert with check (true);

create policy "Contact messages are viewable by everyone." on public.contact_messages
  for select using (true);


-- Trigger to automatically delete the authentication user when their profile row is deleted
CREATE OR REPLACE FUNCTION public.handle_profile_deleted()
RETURNS TRIGGER AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = OLD.id) THEN
    DELETE FROM auth.users WHERE id = OLD.id;
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_deleted ON public.profiles;
CREATE TRIGGER on_profile_deleted
  AFTER DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_profile_deleted();


