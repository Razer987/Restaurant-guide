-- ============================================================
-- Restaurant-Guide Landshut – Datenbank-Schema für Supabase
-- ============================================================
-- Diese Datei im Supabase-Dashboard unter "SQL Editor" einfügen
-- und einmal komplett ausführen ("Run").
-- ============================================================

-- ---------- Tabellen ----------

-- Profile: Anzeigename pro Nutzer (z. B. "Lena")
create table profiles (
  id           uuid primary key references auth.users on delete cascade,
  display_name text not null,
  created_at   timestamptz not null default now()
);

-- Restaurants
create table restaurants (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  stadtteil  text,
  adresse    text,
  art        text,                                  -- z. B. Italienisch, Burger
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);

-- Bewertungs-Kriterien (eigene Tabelle = später leicht änderbar)
create table criteria (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  sort_order int  not null default 0,              -- Reihenfolge in der Anzeige
  created_at timestamptz not null default now()
);

-- Bewertungen
create table ratings (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users  on delete cascade,
  restaurant_id uuid not null references restaurants on delete cascade,
  criterion_id  uuid not null references criteria    on delete cascade,
  score         int  not null check (score between 1 and 5),
  kommentar     text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, restaurant_id, criterion_id)    -- eine Note pro Kombination
);

-- Start-Kriterien (kann später angepasst werden)
insert into criteria (name, sort_order) values
  ('Essen',      1),
  ('Preis',      2),
  ('Ambiente',   3),
  ('Service',    4),
  ('Sauberkeit', 5);

-- ---------- Row Level Security (RLS) ----------
-- Jeder eingeloggte Nutzer darf alles lesen, aber nur eigene
-- Bewertungen/Profile anlegen, ändern und löschen.

alter table profiles    enable row level security;
alter table restaurants enable row level security;
alter table criteria    enable row level security;
alter table ratings     enable row level security;

-- Lesen: für alle eingeloggten Nutzer erlaubt
create policy "lesen_eingeloggt" on restaurants for select to authenticated using (true);
create policy "lesen_eingeloggt" on criteria    for select to authenticated using (true);
create policy "lesen_eingeloggt" on ratings     for select to authenticated using (true);
create policy "lesen_eingeloggt" on profiles    for select to authenticated using (true);

-- Restaurants: eingeloggte dürfen hinzufügen
create policy "rest_einfuegen" on restaurants for insert to authenticated with check (true);

-- Bewertungen: nur eigene anlegen/ändern/löschen
create policy "rating_einfuegen" on ratings for insert to authenticated
  with check (auth.uid() = user_id);
create policy "rating_aendern" on ratings for update to authenticated
  using (auth.uid() = user_id);
create policy "rating_loeschen" on ratings for delete to authenticated
  using (auth.uid() = user_id);

-- Eigenes Profil verwalten
create policy "profil_einfuegen" on profiles for insert to authenticated
  with check (auth.uid() = id);
create policy "profil_aendern" on profiles for update to authenticated
  using (auth.uid() = id);
