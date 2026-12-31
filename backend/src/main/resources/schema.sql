create table if not exists garage_builds (
  id varchar(36) primary key,
  name varchar(80) not null,
  vehicle_id varchar(40) not null,
  boost double precision not null,
  fuel integer not null,
  ignition integer not null,
  cooling integer not null,
  intake boolean not null,
  exhaust boolean not null,
  intercooler boolean not null,
  created_at timestamp with time zone not null
);
