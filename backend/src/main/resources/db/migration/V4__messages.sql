create table messages (
    id        bigint        not null auto_increment primary key,
    match_id  bigint        not null,
    sender_id bigint        not null,
    body      varchar(1000) not null,
    sent_at   datetime(6)   not null,
    constraint fk_messages_match foreign key (match_id) references matches (id) on delete cascade,
    constraint fk_messages_sender foreign key (sender_id) references owners (id) on delete cascade,
    index ix_messages_match (match_id, id)
);
