-- ZeroCaos: Esquema Multi-Tenant en Supabase (Postgres + RLS)
-- Ejecutar en el SQL Editor de Supabase

create extension if not exists "pgcrypto";

-- 1. Tabla de Negocios / Profesionales (Tenants)
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  category text not null default 'general_service',
  whatsapp_phone text not null,
  address text not null default '',
  maps_url text not null default '',
  schedule_text text not null default '',
  accent_color text not null default '#22c55e',
  admin_password text not null default '',
  form_schema jsonb not null default '[]'::jsonb,
  message_templates jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_tenants_slug on public.tenants (slug);

-- 2. Miembros autorizados de cada Tenant
create table if not exists public.tenant_members (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'staff')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

-- 3. Consultas / Tickets (Pre-filtro + Mensajes Colgados)
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  code text not null,
  customer_name text not null,
  customer_phone text not null,
  answers jsonb not null default '{}'::jsonb,
  photo_url text,
  status text not null default 'pending' check (status in ('pending', 'quoted', 'in_progress', 'ready', 'closed')),
  estimated_price text,
  internal_notes text,
  last_contacted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_tickets_tenant_status on public.tickets (tenant_id, status, created_at desc);

-- 4. Row-Level Security (RLS)
alter table public.tenants enable row level security;
alter table public.tenant_members enable row level security;
alter table public.tickets enable row level security;

-- Tenants: Lectura pública solo si está activo
create policy "Public can view active tenants"
  on public.tenants for select
  using (is_active = true);

-- Tenants: Solo miembros pueden editar su propio tenant
create policy "Members can update their tenant"
  on public.tenants for update
  using (
    exists (
      select 1 from public.tenant_members tm
      where tm.tenant_id = tenants.id and tm.user_id = auth.uid()
    )
  );

-- Tenant Members: Cada usuario ve sus propias membresías
create policy "Users can view own memberships"
  on public.tenant_members for select
  using (user_id = auth.uid());

-- Tickets: Cualquier visitante puede crear una consulta para un tenant activo
create policy "Public can insert tickets for active tenants"
  on public.tickets for insert
  with check (
    exists (
      select 1 from public.tenants t
      where t.id = tickets.tenant_id and t.is_active = true
    )
  );

-- Tickets: Solo miembros autenticados del tenant pueden leer, actualizar o borrar tickets
create policy "Tenant members can read tickets"
  on public.tickets for select
  using (
    exists (
      select 1 from public.tenant_members tm
      where tm.tenant_id = tickets.tenant_id and tm.user_id = auth.uid()
    )
  );

create policy "Tenant members can update tickets"
  on public.tickets for update
  using (
    exists (
      select 1 from public.tenant_members tm
      where tm.tenant_id = tickets.tenant_id and tm.user_id = auth.uid()
    )
  );

create policy "Tenant members can delete tickets"
  on public.tickets for delete
  using (
    exists (
      select 1 from public.tenant_members tm
      where tm.tenant_id = tickets.tenant_id and tm.user_id = auth.uid()
    )
  );
