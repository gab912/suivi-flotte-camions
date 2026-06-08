create extension if not exists "uuid-ossp";

create table vehicles (
  id uuid primary key default uuid_generate_v4(),
  plate text unique not null,
  brand text, model text, year int,
  current_km numeric default 0,
  last_service_date date, last_service_km numeric default 0,
  next_oil_date date, next_oil_km numeric default 0,
  ct_expiry date, insurance_expiry date,
  status text default 'Actif',
  comment text,
  created_at timestamptz default now()
);

create table parts (
  id uuid primary key default uuid_generate_v4(),
  name text unique not null,
  qty numeric default 0,
  min_qty numeric default 0,
  unit text,
  created_at timestamptz default now()
);

create table maintenance (
  id uuid primary key default uuid_generate_v4(),
  date date not null,
  vehicle_id uuid references vehicles(id) on delete cascade,
  km numeric default 0,
  type text not null,
  description text,
  cost_ht numeric default 0,
  cost_ttc numeric default 0,
  invoice_number text,
  next_oil_date date,
  next_oil_km numeric default 0,
  comment text,
  created_at timestamptz default now()
);

create table maintenance_parts (
  id uuid primary key default uuid_generate_v4(),
  maintenance_id uuid references maintenance(id) on delete cascade,
  part_id uuid references parts(id) on delete restrict,
  qty numeric default 0
);

create table fuel_tickets (
  id uuid primary key default uuid_generate_v4(),
  date date not null,
  vehicle_id uuid references vehicles(id) on delete cascade,
  type text check (type in ('Gasoil','AdBlue')),
  km_start numeric default 0,
  km_end numeric default 0,
  liters1 numeric default 0,
  cost1 numeric default 0,
  liters2 numeric default 0,
  cost2 numeric default 0,
  total_liters numeric default 0,
  total_cost numeric default 0,
  km_done numeric default 0,
  conso_l100 numeric default 0,
  week text, month text, year text,
  comment text,
  created_at timestamptz default now()
);

create or replace function add_part_stock(p_part_id uuid, p_qty numeric)
returns void as $$
begin
  update parts set qty = coalesce(qty,0) + p_qty where id = p_part_id;
end;
$$ language plpgsql;

create or replace view alerts_view as
select v.plate,
case
 when v.next_oil_km > 0 and v.current_km > v.next_oil_km then 'Urgent'
 when v.next_oil_km > 0 and v.next_oil_km - v.current_km <= 2000 then 'À surveiller'
 when v.ct_expiry is not null and v.ct_expiry < current_date then 'Urgent'
 when v.ct_expiry is not null and v.ct_expiry <= current_date + interval '30 days' then 'À surveiller'
 when v.insurance_expiry is not null and v.insurance_expiry < current_date then 'Urgent'
 when v.insurance_expiry is not null and v.insurance_expiry <= current_date + interval '30 days' then 'À surveiller'
end as status,
case
 when v.next_oil_km > 0 and v.current_km > v.next_oil_km then v.plate || ' : vidange dépassée de ' || (v.current_km - v.next_oil_km)::text || ' km'
 when v.next_oil_km > 0 and v.next_oil_km - v.current_km <= 2000 then v.plate || ' : vidange à prévoir dans ' || (v.next_oil_km - v.current_km)::text || ' km'
 when v.ct_expiry is not null and v.ct_expiry < current_date then v.plate || ' : contrôle technique expiré'
 when v.ct_expiry is not null and v.ct_expiry <= current_date + interval '30 days' then v.plate || ' : contrôle technique bientôt expiré'
 when v.insurance_expiry is not null and v.insurance_expiry < current_date then v.plate || ' : assurance expirée'
 when v.insurance_expiry is not null and v.insurance_expiry <= current_date + interval '30 days' then v.plate || ' : assurance bientôt expirée'
end as message
from vehicles v
where v.status <> 'HS'
and (
  (v.next_oil_km > 0 and v.next_oil_km - v.current_km <= 2000)
  or (v.ct_expiry is not null and v.ct_expiry <= current_date + interval '30 days')
  or (v.insurance_expiry is not null and v.insurance_expiry <= current_date + interval '30 days')
)
union all
select p.name, 'Urgent', 'Stock : ' || p.name || ' à commander. Stock actuel : ' || p.qty::text
from parts p
where coalesce(p.qty,0) <= coalesce(p.min_qty,0);

insert into vehicles (plate,status) values
('GX-705-VR','Actif'),('FS-608-XL','Actif'),('GS-173-HM','Actif'),('GT-546-JA','Actif'),('GK-174-LY','Actif'),
('GZ-960-LC','Actif'),('GZ-778-DX','Actif'),('GK-074-LY','Actif'),('FX-009-JY','Actif'),('HF-581-RR','Actif'),
('GS-266-GX','Actif'),('HD-046-MD','Actif'),('FX-260-KV','Actif'),('HF-658-HB','Actif'),('HD-486-MD','Actif'),
('GS-772-GW','Actif'),('HC-019-FP','Actif'),('GS-257-AT','Actif'),('GR-441-ZG','Actif'),('GS-186-YC','Actif'),
('GS-930-KS','Actif'),('HA-525-JH','Actif'),('GV-244-JX','Actif'),('GW-560-FE','Actif'),('GT-927-KL','Actif'),
('GT-088-LT','Actif'),('GR-533-XZ','Actif'),('FJ-209-HN','HS'),('GK-120-YL','HS')
on conflict (plate) do nothing;

insert into parts (name, qty, min_qty, unit) values
('Plaquettes de frein AV',0,0,'jeu'),('Plaquettes de frein AR',0,0,'jeu'),('Huile moteur',0,0,'L'),
('Liquide de frein',0,0,'L'),('Filtre à gazole',0,0,'pièce'),('Filtre à air',0,0,'pièce'),
('Filtre habitacle',0,0,'pièce'),('Disque de frein AV',0,0,'pièce'),('Disque de frein AR',0,0,'pièce'),('AdBlue',0,0,'L')
on conflict (name) do nothing;
