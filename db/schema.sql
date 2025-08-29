create extension if not exists "uuid-ossp"; create extension if not exists pgcrypto;
create table if not exists doctors(id bigserial primary key,name text not null,specialty text not null,city text not null,modalities text[] not null default '{}',price_pyg integer not null,rating numeric(2,1) not null default 4.8,tags text[] not null default '{}',info text);
create table if not exists slots(id bigserial primary key,doctor_id bigint references doctors(id) on delete cascade,start_time timestamptz not null,end_time timestamptz not null,status text not null default 'free');
create table if not exists bookings(id bigserial primary key,doctor_id bigint references doctors(id) on delete cascade,patient_id uuid,patient_name text not null,patient_email text not null,modality text not null check (modality in ('Presencial','Telemedicina')),reason text,start_time timestamptz not null,end_time timestamptz not null,status text not null default 'pendiente',created_at timestamptz default now());
create table if not exists messages(id bigserial primary key,booking_id bigint references bookings(id) on delete cascade,author text not null,content text not null,sent_at timestamptz default now());
create table if not exists payments(id bigserial primary key,booking_id bigint references bookings(id) on delete cascade,amount integer not null,currency text not null default 'PYG',status text not null default 'pending',tx_id text);
alter table doctors enable row level security; alter table bookings enable row level security; alter table messages enable row level security;
create policy doctors_read_all on doctors for select using (true);
create policy bookings_insert_auth on bookings for insert to authenticated with check (auth.uid() is not null and patient_id = auth.uid());
create policy bookings_read_own on bookings for select to authenticated using (patient_id = auth.uid());
create or replace function booking_overlap(p_doctor_id bigint,p_start timestamptz,p_end timestamptz) returns table(id bigint) language plpgsql as $$ begin return query select b.id from bookings b where b.doctor_id=p_doctor_id and tstzrange(b.start_time,b.end_time,'[)') && tstzrange(p_start,p_end,'[)'); end; $$;
insert into doctors (name,specialty,city,modalities,price_pyg,rating,tags,info) values
('Dra. Ana Gómez','Neumología','Asunción', array['Presencial','Telemedicina'],180000,4.9, array['Asma','EPOC','Rehabilitación respiratoria'], 'Consultorio en Villa Morra. Teleconsulta disponible.'),
('Dr. Luis Ferreira','Cardiología','San Lorenzo', array['Presencial'],200000,4.8, array['ECG','Hipertensión','Chequeo anual'], 'Estacionamiento propio. Resultados en línea.'),
('Dra. Sofía Ríos','Dermatología','Asunción', array['Telemedicina'],150000,4.7, array['Acné','Dermatitis','Tele-derma'], 'Recetas electrónicas. Cobertura particular.'),
('Dr. Miguel Peña','Medicina Interna','Lambaré', array['Presencial','Telemedicina'],160000,4.6, array['Chequeo general','Diabetes','Telemed'], 'Clínica céntrica. Pago con tarjeta.'),
('Dra. Carla López','Pediatría','Ciudad del Este', array['Presencial'],170000,4.9, array['Control niño sano','Vacunas','Nutrición'], 'Ambiente familiar. Estacionamiento fácil.');
DO $$ declare d1 bigint; begin select id into d1 from doctors order by id limit 1; if d1 is not null then insert into slots(doctor_id,start_time,end_time,status) select d1, now()+(i*interval '30 minutes'), now()+((i+1)*interval '30 minutes'), 'free' from generate_series(1,8) as s(i); end if; end $$;
