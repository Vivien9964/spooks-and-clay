
alter table orders add column carrier         varchar(100);
alter table orders add column tracking_number varchar(100);
alter table orders add column shipped_at      timestamp(6) with time zone;
alter table orders add column delivered_at    timestamp(6) with time zone;
alter table orders add column version         bigint not null default 0;