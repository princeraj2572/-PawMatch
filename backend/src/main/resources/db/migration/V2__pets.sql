-- breed_group and size feed the compatibility score. ears, coat, accent and marking draw the portrait.
create table breeds (
    id          bigint      not null auto_increment primary key,
    species     varchar(10) not null,
    name        varchar(60) not null,
    breed_group varchar(20) not null,
    size        int         not null,
    ears        varchar(10) not null,
    coat        varchar(7)  not null,
    accent      varchar(7)  not null,
    marking     varchar(10) not null,
    constraint uq_breeds_name unique (species, name),
    constraint ck_breeds_size check (size between 1 and 5)
);

insert into breeds (species, name, breed_group, size, ears, coat, accent, marking) values
('DOG', 'Australian Shepherd',        'Herding',   3, 'folded',  '#6E7F99', '#FFFFFF', 'blaze'),
('DOG', 'Beagle',                     'Hound',     2, 'long',    '#B46A35', '#FFFFFF', 'blaze'),
('DOG', 'Border Collie',              'Herding',   3, 'folded',  '#2B2D3A', '#FFFFFF', 'blaze'),
('DOG', 'Boxer',                      'Working',   4, 'folded',  '#B9713B', '#3A2A25', 'mask'),
('DOG', 'Cocker Spaniel',             'Sporting',  2, 'long',    '#B5672F', '#DDA56C', 'plain'),
('DOG', 'Dachshund',                  'Hound',     1, 'long',    '#6B3A22', '#C98A52', 'tan'),
('DOG', 'Dalmatian',                  'Companion', 4, 'floppy',  '#FFFFFF', '#2B2D3A', 'spots'),
('DOG', 'French Bulldog',             'Companion', 2, 'pricked', '#8A8F9E', '#C9CCD6', 'plain'),
('DOG', 'German Shepherd',            'Herding',   4, 'pricked', '#C08A4C', '#3A2E2A', 'mask'),
('DOG', 'Golden Retriever',           'Sporting',  4, 'floppy',  '#D9973F', '#F2D09A', 'plain'),
('DOG', 'Great Dane',                 'Working',   5, 'folded',  '#A9ADB8', '#8C909C', 'plain'),
('DOG', 'Indian Pariah Dog',          'Hound',     3, 'pricked', '#C98E55', '#EED6B2', 'plain'),
('DOG', 'Jack Russell Terrier',       'Terrier',   1, 'folded',  '#F6F3EE', '#B0703A', 'patch'),
('DOG', 'Labrador Retriever',         'Sporting',  4, 'floppy',  '#E3B778', '#F6E3BF', 'plain'),
('DOG', 'Pembroke Welsh Corgi',       'Herding',   2, 'pricked', '#DB8B3C', '#FFFFFF', 'blaze'),
('DOG', 'Pomeranian',                 'Toy',       1, 'pricked', '#E39A4B', '#F9DEB4', 'plain'),
('DOG', 'Poodle',                     'Companion', 3, 'long',    '#EADBC8', '#F8F0E4', 'plain'),
('DOG', 'Pug',                        'Toy',       1, 'folded',  '#E0C08F', '#3B3230', 'mask'),
('DOG', 'Rajapalayam',                'Hound',     4, 'folded',  '#F1ECE4', '#EBCFC5', 'plain'),
('DOG', 'Rottweiler',                 'Working',   5, 'floppy',  '#26242B', '#B56B34', 'tan'),
('DOG', 'Shih Tzu',                   'Toy',       1, 'long',    '#F7F3EC', '#B98A5A', 'patch'),
('DOG', 'Siberian Husky',             'Working',   4, 'pricked', '#6F7C92', '#FFFFFF', 'blaze'),
('DOG', 'Staffordshire Bull Terrier', 'Terrier',   3, 'folded',  '#7C8597', '#FFFFFF', 'blaze'),
('DOG', 'Small mixed breed',          'Mixed',     1, 'folded',  '#C79A6B', '#F1DEC5', 'patch'),
('DOG', 'Medium mixed breed',         'Mixed',     3, 'floppy',  '#A9744A', '#F1DEC5', 'patch'),
('DOG', 'Large mixed breed',          'Mixed',     5, 'floppy',  '#5B4636', '#D9B68C', 'tan'),
('CAT', 'Abyssinian',                 'Oriental',  2, 'pricked', '#C27B45', '#EBC196', 'plain'),
('CAT', 'Bengal',                     'Shorthair', 3, 'pricked', '#D29A52', '#F4DDB4', 'tabby'),
('CAT', 'British Shorthair',          'Shorthair', 3, 'pricked', '#8E9AAF', '#C3CCDA', 'plain'),
('CAT', 'Domestic Longhair',          'Longhair',  2, 'pricked', '#2E2D38', '#FFFFFF', 'blaze'),
('CAT', 'Domestic Shorthair',         'Shorthair', 2, 'pricked', '#E39A4B', '#FBE3C2', 'tabby'),
('CAT', 'Maine Coon',                 'Longhair',  5, 'pricked', '#8A6A4F', '#D9BC98', 'tabby'),
('CAT', 'Persian',                    'Longhair',  2, 'pricked', '#F0E6DA', '#FFFFFF', 'plain'),
('CAT', 'Ragdoll',                    'Longhair',  4, 'pricked', '#F1E8DC', '#7A6658', 'points'),
('CAT', 'Scottish Fold',              'Shorthair', 2, 'folded',  '#A7A9B5', '#DEE0E7', 'tabby'),
('CAT', 'Siamese',                    'Oriental',  2, 'pricked', '#EFE3D0', '#4B3A35', 'points'),
('CAT', 'Sphynx',                     'Oriental',  2, 'pricked', '#E6B9A6', '#F3D8CC', 'plain');

create table pets (
    id            bigint       not null auto_increment primary key,
    owner_id      bigint       not null,
    breed_id      bigint       not null,
    name          varchar(40)  not null,
    birth_date    date         not null,
    bio           varchar(300) not null,
    energy        int          not null,
    playfulness   int          not null,
    sociability   int          not null,
    assertiveness int          not null,
    photo_version bigint,
    created_at    datetime(6)  not null,
    constraint fk_pets_owner foreign key (owner_id) references owners (id) on delete cascade,
    constraint fk_pets_breed foreign key (breed_id) references breeds (id),
    constraint ck_pets_traits check (energy between 1 and 5 and playfulness between 1 and 5
        and sociability between 1 and 5 and assertiveness between 1 and 5)
);

-- Kept apart from pets so that listing pets never loads image bytes.
create table pet_photos (
    pet_id bigint     not null primary key,
    jpeg   mediumblob not null,
    constraint fk_pet_photos_pet foreign key (pet_id) references pets (id) on delete cascade
);
