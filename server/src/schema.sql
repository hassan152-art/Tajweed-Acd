-- Runs on every start; "if not exists" makes it safe to repeat.

create table if not exists admins (
  id serial primary key,
  email text unique not null,
  name text not null default 'Admin',
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- Site-wide texts and options, edited on the admin "Website texts" page
create table if not exists settings (
  key text primary key,
  value jsonb not null
);

create table if not exists courses (
  id serial primary key,
  slug text unique not null,
  title text not null,
  category text not null default 'Quran',
  layout text not null default 'standard', -- standard | modules | names
  pill text not null default '',
  tagline text not null default '',
  summary text not null default '',
  photo text not null default '',
  color text not null default '#e9b949',
  facts jsonb not null default '[]',
  stats jsonb not null default '[]',
  outcomes jsonb not null default '[]',
  levels jsonb not null default '[]',
  why jsonb not null default '[]',
  faqs jsonb not null default '[]',
  note text not null default '',
  home boolean not null default false,
  sort int not null default 0,
  published boolean not null default true
);

create table if not exists teachers (
  id serial primary key,
  slug text unique not null,
  name text not null,
  gender text not null default 'female',
  title text not null default '',
  photo text not null default '',
  teaches text not null default '',
  intro text not null default '',
  bio text not null default '',
  languages jsonb not null default '[]',
  subjects jsonb not null default '[]',
  education jsonb not null default '[]',
  experience_years int,
  joined_year int,
  sample boolean not null default false,
  sort int not null default 0,
  published boolean not null default true
);

create table if not exists reviews (
  id serial primary key,
  author text not null,
  relation text not null default '',
  body text not null default '',
  video_url text not null default '',
  teacher_id int references teachers(id) on delete set null,
  course text not null default '',
  sample boolean not null default false,
  sort int not null default 0,
  published boolean not null default true
);

create table if not exists plans (
  id serial primary key,
  name text not null,
  subtitle text not null default '',
  rate numeric(10, 2) not null default 0,
  unit text not null default 'hour',
  features jsonb not null default '[]',
  highlight boolean not null default false,
  sort int not null default 0,
  published boolean not null default true
);

create table if not exists modules (
  id serial primary key,
  title text not null,
  sub text not null default '',
  color text not null default '#e9b949',
  photo text not null default '',
  sort int not null default 0
);

create table if not exists sessions (
  id serial primary key,
  module_id int not null references modules(id) on delete cascade,
  n int not null,
  title text not null,
  who text not null default '',
  topic text not null default '',
  explore text not null default '',
  takeaway text not null default '',
  activity text not null default '',
  how text not null default '',
  refs text not null default ''
);

create table if not exists names (
  id serial primary key,
  arabic text not null,
  name text not null,
  meaning text not null default '',
  sort int not null default 0
);

-- Free trial and free consultation requests, and contact-page messages, from the website
create table if not exists bookings (
  id serial primary key,
  kind text not null check (kind in ('trial', 'consultation', 'message')),
  first_name text not null,
  last_name text not null default '',
  email text not null default '',
  phone text not null default '',
  student text not null default '',
  age int,
  course text not null default '',
  teacher_id int references teachers(id) on delete set null,
  preferred_time text not null default '',
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'enrolled', 'closed')),
  admin_note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists bookings_created on bookings (created_at desc);

-- Added after the first release: course levels, reasons and questions
alter table courses add column if not exists levels jsonb not null default '[]';
alter table courses add column if not exists why jsonb not null default '[]';
alter table courses add column if not exists faqs jsonb not null default '[]';
-- Added 22 Dec 2026: a teacher's Islamic education and teaching experience, beside the academic education
alter table teachers add column if not exists islamic jsonb not null default '[]';
alter table teachers add column if not exists experience jsonb not null default '[]';
-- Class days and times, shown in a box on the course page (this replaced the old "note")
alter table courses add column if not exists times text not null default '';

-- Added later: messages from the contact page are saved with the requests
alter table bookings drop constraint if exists bookings_kind_check;
alter table bookings add constraint bookings_kind_check check (kind in ('trial', 'consultation', 'message', 'notify'));

-- Added 20 Dec 2026: where the family is ("Asia/Karachi"), and when their one-hour bracket starts ("17:00", their own time)
alter table bookings add column if not exists timezone text not null default '';
alter table bookings add column if not exists exact_time text not null default '';

-- Added 22 Dec 2026: the short booking form asks for the country, and whether the class is for a child or for the person writing
alter table bookings add column if not exists country text not null default '';
alter table bookings add column if not exists class_for text not null default '';
-- Ways to pay for a course that has no hourly rate: [["Full course, paid once", "120"], ...] in US dollars; an empty price shows "To be announced"
alter table plans add column if not exists options jsonb not null default '[]';

-- ---------- Parent portal (added Dec 2026) ----------
-- Families get a login made by the admin. Passwords are stored only as scrypt hashes.
create table if not exists parents (
  id serial primary key,
  name text not null,
  email text not null unique,
  phone text not null default '',
  password_hash text not null default '',
  must_change boolean not null default true,
  active boolean not null default true,
  note text not null default '',
  last_login timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists students (
  id serial primary key,
  parent_id int not null references parents(id) on delete cascade,
  name text not null,
  gender text not null default 'girl' check (gender in ('girl', 'boy', 'female', 'male')),
  age int,
  course_id int references courses(id) on delete set null,
  teacher_id int references teachers(id) on delete set null,
  level text not null default '',
  schedule text not null default '',
  class_link text not null default '',
  status text not null default 'active' check (status in ('active', 'paused', 'left')),
  started_on date,
  note text not null default ''
);
create index if not exists students_parent on students (parent_id);

-- Added 22 Dec 2026: the weekly class days (0 = Sunday), the time, and the fee for one class. From these the portal counts the
-- classes in a month, and the admin works out each month's fee.
alter table students add column if not exists class_days jsonb not null default '[]';
alter table students add column if not exists class_time text not null default '';
alter table students add column if not exists class_fee numeric(10, 2);
alter table students add column if not exists fee_currency text not null default '$';

-- One row for each class: attendance, what was covered, homework and the teacher's words
create table if not exists reports (
  id serial primary key,
  student_id int not null references students(id) on delete cascade,
  day date not null default current_date,
  attendance text not null default 'present' check (attendance in ('present', 'late', 'absent', 'excused')),
  lesson text not null default '',
  homework text not null default '',
  teacher_note text not null default '',
  stars int check (stars between 1 and 5),
  created_at timestamptz not null default now()
);
create index if not exists reports_student on reports (student_id, day desc);

-- Books, printables and recordings: for everyone in a course, or for one student
create table if not exists materials (
  id serial primary key,
  title text not null,
  kind text not null default 'book' check (kind in ('book', 'printable', 'audio', 'video', 'link')),
  url text not null default '',
  course_id int references courses(id) on delete cascade,
  student_id int references students(id) on delete cascade,
  note text not null default '',
  sort int not null default 0
);

create table if not exists fees (
  id serial primary key,
  parent_id int not null references parents(id) on delete cascade,
  month text not null,
  amount numeric(10, 2) not null default 0,
  currency text not null default '$',
  status text not null default 'due' check (status in ('due', 'paid', 'waived')),
  paid_on date,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists fees_parent on fees (parent_id);
-- Added 22 Dec 2026: whose classes a fee is for, so one month is never charged twice
alter table fees add column if not exists student_id int references students(id) on delete set null;
create unique index if not exists fees_student_month on fees (student_id, month) where student_id is not null;

-- Uploaded photos, PDFs and MP3s. Kept in the database so they also work on Vercel,
-- where the server has no disk of its own.
create table if not exists files (
  id serial primary key,
  name text not null unique,
  type text not null,
  size int not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

-- Added 22 Dec 2026: a big file (a Qaida PDF, for example) arrives in pieces, because Vercel takes at most 4.5 MB at a time
alter table files add column if not exists ready boolean not null default true;
alter table files add column if not exists part_size int not null default 0;
create table if not exists file_parts (
  file text not null references files(name) on delete cascade,
  n int not null,
  data bytea not null,
  primary key (file, n)
);
-- PDFs, MP3s and photos are compressed already; trying again only makes the upload slow
alter table file_parts alter column data set storage external;

-- Login and form attempts, to slow down password guessing (works across server copies)
create table if not exists attempts (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists attempts_key on attempts (key, at);
