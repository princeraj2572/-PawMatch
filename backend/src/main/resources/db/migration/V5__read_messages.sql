-- The newest message each side has read, or 0 for none.
alter table matches
    add column read_by_a bigint not null default 0,
    add column read_by_b bigint not null default 0;

-- Conversations from before this existed count as read.
update matches m
set read_by_a = coalesce((select max(id) from messages where match_id = m.id), 0),
    read_by_b = read_by_a;
