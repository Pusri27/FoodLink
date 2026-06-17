-- Create a table for user profiles (donors and recipients)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  role text not null check (role in ('donor', 'recipient', 'courier')),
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
