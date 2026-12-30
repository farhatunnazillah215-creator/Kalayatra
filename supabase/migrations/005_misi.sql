insert into chapters(id,title,grade,storyline) values('00000000-0000-0000-0000-000000000010','Jejak Kerajaan Nusantara',10,'Kutai di Kalimantan Timur meninggalkan prasasti Yupa. Sriwijaya tumbuh sebagai kerajaan maritim bercorak Buddha, dan salah satu buktinya Prasasti Kedukan Bukit. Samudera Pasai adalah salah satu kerajaan Islam awal di Nusantara, dengan raja pertama Sultan Malik al-Saleh.') on conflict (id) do update set storyline=excluded.storyline, title=excluded.title, grade=excluded.grade;
with m as (insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000010','Sumber tertua','individual','{"text": "Sumber utama tentang Kerajaan Kutai adalah…", "options": ["Kitab Negarakertagama", "Prasasti Kedukan Bukit", "Prasasti Yupa"]}',1) returning id) insert into mission_keys select id,to_jsonb('Prasasti Yupa'::text) from m;
with m as (insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000010','Kerajaan maritim','individual','{"text": "Prasasti Kedukan Bukit berkaitan dengan…", "options": ["Majapahit", "Sriwijaya", "Tarumanegara"]}',2) returning id) insert into mission_keys select id,to_jsonb('Sriwijaya'::text) from m;
with m as (insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000010','Pesisir utara','individual','{"text": "Raja pertama Samudera Pasai adalah…", "options": ["Raden Patah", "Sultan Iskandar Muda", "Sultan Malik al-Saleh"]}',3) returning id) insert into mission_keys select id,to_jsonb('Sultan Malik al-Saleh'::text) from m;
insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000010','Analisis sejarawan','individual','{"text": "Mengapa letak di jalur perdagangan laut memengaruhi perkembangan kerajaan Nusantara? Beri satu contoh dan buktinya."}',4);
insert into chapters(id,title,grade,storyline) values('00000000-0000-0000-0000-000000000045','Jalan Menuju Kemerdekaan',11,'Pada Agustus 1945 Jepang menyerah kepada Sekutu. Golongan muda mendesak agar kemerdekaan segera diproklamasikan dan membawa Soekarno serta Hatta ke Rengasdengklok pada 16 Agustus. Naskah kemudian dirumuskan di rumah Laksamana Maeda, dan Proklamasi dibacakan pada 17 Agustus 1945.') on conflict (id) do update set storyline=excluded.storyline, title=excluded.title, grade=excluded.grade;
with m as (insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000045','Peristiwa 16 Agustus','individual','{"text": "Soekarno dan Hatta dibawa golongan muda ke…", "options": ["Linggarjati", "Rengasdengklok", "Surabaya"]}',1) returning id) insert into mission_keys select id,to_jsonb('Rengasdengklok'::text) from m;
with m as (insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000045','Ruang perumusan','individual','{"text": "Naskah Proklamasi dirumuskan di rumah…", "options": ["Jenderal Terauchi", "Laksamana Maeda", "Sukarni"]}',2) returning id) insert into mission_keys select id,to_jsonb('Laksamana Maeda'::text) from m;
with m as (insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000045','Mesin tik','individual','{"text": "Naskah Proklamasi diketik oleh…", "options": ["Ahmad Soebardjo", "Chaerul Saleh", "Sayuti Melik"]}',3) returning id) insert into mission_keys select id,to_jsonb('Sayuti Melik'::text) from m;
insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000045','Analisis sejarawan','individual','{"text": "Bandingkan sikap golongan tua dan golongan muda tentang waktu proklamasi. Apa alasan masing-masing?"}',4);
insert into chapters(id,title,grade,storyline) values('00000000-0000-0000-0000-000000000012','Dari Demokrasi Terpimpin ke Reformasi',12,'Dekret Presiden 5 Juli 1959 memberlakukan kembali UUD 1945 dan mengawali Demokrasi Terpimpin. Supersemar tahun 1966 membuka jalan peralihan kekuasaan kepada Soeharto. Krisis ekonomi dan gerakan mahasiswa berujung pada pengunduran diri Soeharto pada 21 Mei 1998.') on conflict (id) do update set storyline=excluded.storyline, title=excluded.title, grade=excluded.grade;
with m as (insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000012','Awal terpimpin','individual','{"text": "Demokrasi Terpimpin diawali oleh…", "options": ["Dekret Presiden 5 Juli 1959", "Pemilu 1955", "Supersemar"]}',1) returning id) insert into mission_keys select id,to_jsonb('Dekret Presiden 5 Juli 1959'::text) from m;
with m as (insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000012','Peralihan kekuasaan','individual','{"text": "Supersemar dikeluarkan pada…", "options": ["11 Maret 1966", "21 Mei 1998", "5 Juli 1959"]}',2) returning id) insert into mission_keys select id,to_jsonb('11 Maret 1966'::text) from m;
with m as (insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000012','Reformasi','individual','{"text": "Presiden yang menggantikan Soeharto pada 1998 adalah…", "options": ["Abdurrahman Wahid", "B. J. Habibie", "Megawati Soekarnoputri"]}',3) returning id) insert into mission_keys select id,to_jsonb('B. J. Habibie'::text) from m;
insert into missions(chapter_id,title,scope,prompt,position) values('00000000-0000-0000-0000-000000000012','Analisis sejarawan','individual','{"text": "Apa yang berubah dan apa yang berlanjut dari Orde Baru ke Reformasi? Beri satu contoh masing-masing."}',4);

create or replace function create_event(p_class uuid, p_title text, p_minutes int) returns void language plpgsql security definer set search_path='' as $$
declare ch uuid;
begin
  select h.id into ch from public.classes c join public.chapters h on h.grade=c.grade where c.id=p_class and c.teacher_id=auth.uid() limit 1;
  if ch is null then raise exception 'Bukan kelasmu atau chapter belum ada'; end if;
  if char_length(trim(p_title)) < 3 or p_minutes not between 1 and 180 then raise exception 'Judul minimal 3 huruf, durasi 1-180 menit'; end if;
  insert into public.events(class_id,chapter_id,title,mode,duration_seconds) values(p_class,ch,trim(p_title),'adventure',p_minutes*60);
end $$;

create function get_missions(p_event uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare e public.events; teacher boolean; over boolean;
begin
  select * into e from public.events where id=p_event;
  teacher := exists(select 1 from public.classes where id=e.class_id and teacher_id=auth.uid());
  if not teacher and (e.status='draft' or not exists(select 1 from public.class_enrollments where class_id=e.class_id and student_id=auth.uid())) then raise exception 'Belum bisa dibuka'; end if;
  over := e.status='ended' or (e.status='running' and e.ends_at<=now());
  return jsonb_build_object('story',(select storyline from public.chapters where id=e.chapter_id),
    'missions',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'title',m.title,'text',m.prompt->>'text','options',m.prompt->'options',
        'answer',s.answer#>>'{}','score',case when over then s.score end) order by m.position),'[]'::jsonb)
      from public.missions m left join public.mission_submissions s on s.mission_id=m.id and s.event_id=e.id and s.user_id=auth.uid() where m.chapter_id=e.chapter_id),
    'progress',case when teacher then (select coalesce(jsonb_agg(jsonb_build_object('name',p.display_name,
        'done',(select count(*) from public.mission_submissions s where s.event_id=e.id and s.user_id=p.id),
        'correct',(select count(*) from public.mission_submissions s where s.event_id=e.id and s.user_id=p.id and s.score=100),
        'essay',(select s.answer#>>'{}' from public.mission_submissions s where s.event_id=e.id and s.user_id=p.id and s.score is null limit 1)) order by p.display_name),'[]'::jsonb)
      from public.class_enrollments x join public.profiles p on p.id=x.student_id where x.class_id=e.class_id) end);
end $$;

create function submit_answer(p_event uuid, p_mission uuid, p_answer text) returns void language plpgsql security definer set search_path='' as $$
declare e public.events; k jsonb;
begin
  select * into e from public.events where id=p_event for share;
  if e.status is distinct from 'running' or e.ends_at<=now() then raise exception 'Event tidak sedang berlangsung'; end if;
  if not exists(select 1 from public.class_enrollments where class_id=e.class_id and student_id=auth.uid()) then raise exception 'Bukan kelasmu'; end if;
  if not exists(select 1 from public.missions where id=p_mission and chapter_id=e.chapter_id) then raise exception 'Misi tidak sesuai'; end if;
  if char_length(trim(p_answer)) not between 1 and 2000 then raise exception 'Jawaban 1-2000 huruf'; end if;
  if exists(select 1 from public.mission_submissions where event_id=e.id and mission_id=p_mission and user_id=auth.uid()) then raise exception 'Sudah dijawab'; end if;
  insert into public.event_participants(event_id,user_id) values(e.id,auth.uid()) on conflict do nothing;
  select answer into k from public.mission_keys where mission_id=p_mission;
  insert into public.mission_submissions(event_id,mission_id,user_id,answer,score)
    values(e.id,p_mission,auth.uid(),to_jsonb(trim(p_answer)),case when k is null then null when k#>>'{}'=p_answer then 100 else 0 end);
end $$;

revoke execute on function get_missions(uuid), submit_answer(uuid,uuid,text) from public, anon;
grant execute on function get_missions(uuid), submit_answer(uuid,uuid,text) to authenticated;