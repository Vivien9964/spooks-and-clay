alter table orders add column address_line2 varchar(255);
alter table orders add column customer_note varchar(1000);

alter table order_item add column product_name varchar(255);
alter table order_item add column product_image varchar(255);

update order_item oi
set product_name  = p.name,
    product_image = (select pi.src
                     from product_images pi
                     where pi.product_id = p.id
                     order by pi.image_order
    limit 1)
from product p
where p.id = oi.product_id;

alter table order_item alter column product_name set not null;