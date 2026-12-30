alter table classes add column code text unique not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,6)),
  add column team_size int not null default 5 check (team_size between 2 and 8);
alter table class_enrollments add unique(student_id);
create table class_teams(id uuid primary key default gen_random_uuid(), class_id uuid not null references classes on delete cascade, name text not null check(char_length(name) between 2 and 30), unique(class_id,name), unique(class_id,id));
create table class_team_members(class_id uuid not null, team_id uuid not null, student_id uuid not null, primary key(class_id,student_id),
  foreign key(class_id,team_id) references class_teams(class_id,id) on delete cascade,
  foreign key(class_id,student_id) references class_enrollments(class_id,student_id) on delete cascade);
alter table class_teams enable row level security;
alter table class_team_members enable row level security;

create function create_class(p_name text, p_grade int, p_size int) returns void language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from public.profiles where id=auth.uid() and role='teacher') then raise exception 'Hanya guru yang bisa membuat kelas'; end if;
  insert into public.classes(teacher_id,name,grade,team_size) values(auth.uid(),p_name,p_grade,p_size);
end $$;

create function join_class(p_code text) returns void language plpgsql security definer set search_path='' as $$
declare c uuid;
begin
  select id into c from public.classes where code=upper(trim(p_code));
  if c is null then raise exception 'Kode kelas tidak ditemukan'; end if;
  if exists(select 1 from public.class_enrollments where student_id=auth.uid()) then raise exception 'Kamu sudah punya kelas'; end if;
  insert into public.class_enrollments(class_id,student_id) values(c,auth.uid());
end $$;

create function create_team(p_class uuid, p_name text) returns void language plpgsql security definer set search_path='' as $$
declare t uuid; member boolean;
begin
  member := exists(select 1 from public.class_enrollments where class_id=p_class and student_id=auth.uid());
  if not member and not exists(select 1 from public.classes where id=p_class and teacher_id=auth.uid()) then raise exception 'Bukan kelasmu'; end if;
  if member and exists(select 1 from public.class_team_members where student_id=auth.uid()) then raise exception 'Kamu sudah punya tim'; end if;
  insert into public.class_teams(class_id,name) values(p_class,trim(p_name)) returning id into t;
  if member then insert into public.class_team_members values(p_class,t,auth.uid()); end if;
end $$;

create function join_team(p_team uuid) returns void language plpgsql security definer set search_path='' as $$
declare c uuid; size int;
begin
  -- kunci baris tim agar dua siswa tidak merebut kursi terakhir bersamaan
  select class_id into c from public.class_teams where id=p_team for update;
  if not exists(select 1 from public.class_enrollments where class_id=c and student_id=auth.uid()) then raise exception 'Bukan kelasmu'; end if;
  if exists(select 1 from public.class_team_members where student_id=auth.uid()) then raise exception 'Kamu sudah punya tim'; end if;
  select team_size into size from public.classes where id=c;
  if (select count(*) from public.class_team_members where team_id=p_team) >= size then raise exception 'Tim sudah penuh'; end if;
  insert into public.class_team_members values(c,p_team,auth.uid());
end $$;

create function leave_team() returns void language sql security definer set search_path='' as $$
  delete from public.class_team_members where student_id=auth.uid() $$;

create function class_overview() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'grade',c.grade,'code',c.code,'team_size',c.team_size,
    'students',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'job',ch.profession_id,'team',m.team_id) order by p.display_name),'[]'::jsonb)
      from public.class_enrollments e join public.profiles p on p.id=e.student_id
      left join public.characters ch on ch.user_id=p.id
      left join public.class_team_members m on m.class_id=e.class_id and m.student_id=p.id where e.class_id=c.id),
    'teams',(select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'name',t.name) order by t.name),'[]'::jsonb) from public.class_teams t where t.class_id=c.id))),'[]'::jsonb)
  from public.classes c
  where c.teacher_id=auth.uid() or exists(select 1 from public.class_enrollments e where e.class_id=c.id and e.student_id=auth.uid()) $$;

revoke execute on function create_class(text,int,int), join_class(text), create_team(uuid,text), join_team(uuid), leave_team(), class_overview() from public, anon;
grant execute on function create_class(text,int,int), join_class(text), create_team(uuid,text), join_team(uuid), leave_team(), class_overview() to authenticated;
