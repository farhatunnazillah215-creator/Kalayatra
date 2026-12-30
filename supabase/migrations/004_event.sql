insert into chapters(id,title,grade,storyline) values('00000000-0000-0000-0000-000000000045','Jalan Menuju Kemerdekaan',11,'Mengungkap rangkaian peristiwa menjelang Proklamasi 1945.') on conflict (id) do nothing;
alter table events alter column room_code set default upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));

create function create_event(p_class uuid, p_title text, p_minutes int) returns void language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from public.classes where id=p_class and teacher_id=auth.uid()) then raise exception 'Bukan kelasmu'; end if;
  if char_length(trim(p_title)) < 3 or p_minutes not between 1 and 180 then raise exception 'Judul minimal 3 huruf, durasi 1-180 menit'; end if;
  insert into public.events(class_id,chapter_id,title,mode,duration_seconds) values(p_class,'00000000-0000-0000-0000-000000000045',trim(p_title),'adventure',p_minutes*60);
end $$;

create function control_event(p_event uuid, p_action text) returns void language plpgsql security definer set search_path='' as $$
declare e public.events;
begin
  select ev.* into e from public.events ev join public.classes c on c.id=ev.class_id where ev.id=p_event and c.teacher_id=auth.uid() for update of ev;
  if e.id is null then raise exception 'Event tidak ditemukan'; end if;
  if p_action='start' and e.status='draft' then
    if exists(select 1 from public.events where class_id=e.class_id and (status='paused' or (status='running' and ends_at>now()))) then raise exception 'Masih ada event aktif di kelas ini'; end if;
    update public.events set status='running', ends_at=now()+make_interval(secs=>e.duration_seconds) where id=e.id;
  elsif p_action='pause' and e.status='running' and e.ends_at>now() then
    update public.events set status='paused', remaining_seconds=ceil(extract(epoch from e.ends_at-now())), ends_at=null where id=e.id;
  elsif p_action='resume' and e.status='paused' then
    update public.events set status='running', ends_at=now()+make_interval(secs=>e.remaining_seconds) where id=e.id;
  elsif p_action='end' and e.status in ('running','paused') then
    update public.events set status='ended', ends_at=null where id=e.id;
  elsif p_action='delete' and e.status='draft' then
    delete from public.events where id=e.id;
  else raise exception 'Aksi tidak bisa dilakukan pada status ini';
  end if;
end $$;

create function announce(p_event uuid, p_body text) returns void language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from public.events e join public.classes c on c.id=e.class_id where e.id=p_event and c.teacher_id=auth.uid()) then raise exception 'Bukan eventmu'; end if;
  if char_length(trim(p_body)) not between 1 and 500 then raise exception 'Pengumuman 1-500 huruf'; end if;
  insert into public.event_announcements(event_id,body) values(p_event,trim(p_body));
end $$;

create function delete_team(p_team uuid) returns void language plpgsql security definer set search_path='' as $$
begin
  delete from public.class_teams t using public.classes c where t.id=p_team and c.id=t.class_id and c.teacher_id=auth.uid();
  if not found then raise exception 'Hanya guru kelas yang bisa menghapus tim'; end if;
end $$;

create function event_overview() returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('now',now(),
    'classes',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name)),'[]'::jsonb) from public.classes where teacher_id=auth.uid()),
    'events',(select coalesce(jsonb_agg(jsonb_build_object('id',e.id,'title',e.title,'class',c.name,
        'status',case when e.status='running' and e.ends_at<=now() then 'ended' else e.status::text end,
        'ends_at',e.ends_at,'remaining',e.remaining_seconds,'duration',e.duration_seconds,
        'news',(select coalesce(jsonb_agg(a.body order by a.created_at desc),'[]'::jsonb) from public.event_announcements a where a.event_id=e.id))),'[]'::jsonb)
      from public.events e join public.classes c on c.id=e.class_id
      where c.teacher_id=auth.uid() or (e.status<>'draft' and exists(select 1 from public.class_enrollments x where x.class_id=c.id and x.student_id=auth.uid())))) $$;

revoke execute on function create_event(uuid,text,int), control_event(uuid,text), announce(uuid,text), delete_team(uuid), event_overview() from public, anon;
grant execute on function create_event(uuid,text,int), control_event(uuid,text), announce(uuid,text), delete_team(uuid), event_overview() to authenticated;
