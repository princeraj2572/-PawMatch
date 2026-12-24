-- One row hides both owners from each other. Matches and messages are kept, in case a report needs them.
create table blocks (
    id         bigint      not null auto_increment primary key,
    blocker_id bigint      not null,
    blocked_id bigint      not null,
    created_at datetime(6) not null,
    constraint uq_blocks_pair unique (blocker_id, blocked_id),
    constraint fk_blocks_blocker foreign key (blocker_id) references owners (id) on delete cascade,
    constraint fk_blocks_blocked foreign key (blocked_id) references owners (id) on delete cascade
);
