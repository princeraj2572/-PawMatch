create table swipes (
    id         bigint      not null auto_increment primary key,
    swiper_id  bigint      not null,
    target_id  bigint      not null,
    liked      boolean     not null,
    created_at datetime(6) not null,
    constraint uq_swipes_pair unique (swiper_id, target_id),
    constraint fk_swipes_swiper foreign key (swiper_id) references pets (id) on delete cascade,
    constraint fk_swipes_target foreign key (target_id) references pets (id) on delete cascade
);

-- pet_a_id is always the lower id, so a pair can only be stored one way round.
create table matches (
    id         bigint      not null auto_increment primary key,
    pet_a_id   bigint      not null,
    pet_b_id   bigint      not null,
    created_at datetime(6) not null,
    constraint uq_matches_pair unique (pet_a_id, pet_b_id),
    constraint fk_matches_pet_a foreign key (pet_a_id) references pets (id) on delete cascade,
    constraint fk_matches_pet_b foreign key (pet_b_id) references pets (id) on delete cascade
);
