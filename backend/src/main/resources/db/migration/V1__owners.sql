create table owners (
    id            bigint       not null auto_increment primary key,
    email         varchar(254) not null,
    password_hash varchar(100) not null,
    name          varchar(60)  not null,
    city          varchar(80)  not null,
    created_at    datetime(6)  not null,
    constraint uq_owners_email unique (email)
);
