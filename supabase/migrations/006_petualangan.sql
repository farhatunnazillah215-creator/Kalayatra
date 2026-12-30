alter table mission_keys add column if not exists reward text;
update missions set prompt=prompt||'{"place": "Muara Kaman", "who": "Penjaga Prasasti"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000010' and position=1;
update mission_keys set reward='Kutai meninggalkan Yupa, tiang batu bertulisan Pallawa berbahasa Sanskerta. Di sana Raja Mulawarman dipuji karena kedermawanannya.' where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000010' and position=1);
update missions set prompt=prompt||'{"place": "Palembang", "who": "Pelaut Sriwijaya"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000010' and position=2;
update mission_keys set reward='Sriwijaya menguasai jalur laut di sekitar Selat Malaka dan dikenal sebagai tempat belajar agama Buddha. Pendeta I-Tsing pernah singgah.' where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000010' and position=2);
update missions set prompt=prompt||'{"place": "Samudera Pasai", "who": "Saudagar Pasai"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000010' and position=3;
update mission_keys set reward='Pasai tumbuh sebagai pelabuhan dagang di pesisir utara Sumatra. Pedagang dari berbagai negeri ikut menyebarkan Islam.' where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000010' and position=3);
update missions set prompt=prompt||'{"place": "Ruang Arsip", "who": "Arsiparis"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000010' and position=4;
update missions set prompt=prompt||'{"place": "Jakarta", "who": "Sutan Sjahrir"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000045' and position=1;
update mission_keys set reward='Sjahrir mengikuti siaran radio Sekutu dan mengetahui Jepang menyerah. Ia mendorong agar kemerdekaan segera diproklamasikan tanpa menunggu PPKI.' where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000045' and position=1);
update missions set prompt=prompt||'{"place": "Rengasdengklok", "who": "Sukarni"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000045' and position=2;
update mission_keys set reward='Pada 16 Agustus, pemuda membawa Soekarno dan Hatta ke Rengasdengklok. Achmad Soebardjo menjamin proklamasi terlaksana paling lambat 17 Agustus, lalu mereka kembali ke Jakarta.' where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000045' and position=2);
update missions set prompt=prompt||'{"place": "Rumah Maeda", "who": "Sayuti Melik"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000045' and position=3;
update mission_keys set reward='Soekarno menulis konsep, Hatta dan Soebardjo menyumbang gagasan. Sayuti Melik mengetiknya dengan beberapa perubahan, misalnya kata tempoh menjadi tempo.' where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000045' and position=3);
update missions set prompt=prompt||'{"place": "Pegangsaan Timur 56", "who": "Soekarno"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000045' and position=4;
update missions set prompt=prompt||'{"place": "Istana 1959", "who": "Wartawan Muda"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000012' and position=1;
update mission_keys set reward='Konstituante gagal menetapkan UUD baru. Dekret 5 Juli 1959 membubarkannya dan memberlakukan kembali UUD 1945.' where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000012' and position=1);
update missions set prompt=prompt||'{"place": "Jakarta 1966", "who": "Saksi Sejarah"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000012' and position=2;
update mission_keys set reward='Setelah gejolak 1965, Supersemar memberi Soeharto wewenang memulihkan keamanan. Naskah aslinya hingga kini masih diperdebatkan.' where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000012' and position=2);
update missions set prompt=prompt||'{"place": "Senayan 1998", "who": "Mahasiswi Reformasi"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000012' and position=3;
update mission_keys set reward='Krisis ekonomi memicu gelombang demonstrasi. Soeharto mundur pada 21 Mei 1998 dan Wakil Presiden Habibie menggantikannya.' where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000012' and position=3);
update missions set prompt=prompt||'{"place": "Ruang Arsip", "who": "Arsiparis"}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000012' and position=4;
delete from mission_submissions where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000045' and position=1);
update missions set prompt=prompt||'{"text": "Kabar apa yang membuat golongan muda mendesak proklamasi pada Agustus 1945?", "options": ["Belanda menyerah kepada Jepang", "Jepang menyerah kepada Sekutu", "Sekutu meninggalkan Asia"]}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000045' and position=1;
update mission_keys set answer=to_jsonb('Jepang menyerah kepada Sekutu'::text) where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000045' and position=1);
delete from mission_submissions where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000045' and position=2);
update missions set prompt=prompt||'{"text": "Mengapa golongan muda membawa Soekarno dan Hatta keluar Jakarta?", "options": ["Agar jauh dari pengaruh Jepang dan segera memproklamasikan", "Untuk berunding dengan Belanda", "Untuk menghadiri sidang BPUPKI"]}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000045' and position=2;
update mission_keys set answer=to_jsonb('Agar jauh dari pengaruh Jepang dan segera memproklamasikan'::text) where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000045' and position=2);
delete from mission_submissions where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000045' and position=3);
update missions set prompt=prompt||'{"text": "Siapa yang menulis tangan konsep naskah Proklamasi?", "options": ["Sayuti Melik", "Soekarno", "Sukarni"]}'::jsonb where chapter_id='00000000-0000-0000-0000-000000000045' and position=3;
update mission_keys set answer=to_jsonb('Soekarno'::text) where mission_id=(select id from missions where chapter_id='00000000-0000-0000-0000-000000000045' and position=3);

drop function submit_answer(uuid,uuid,text);
create function submit_answer(p_event uuid, p_mission uuid, p_answer text) returns boolean language plpgsql security definer set search_path='' as $$
declare e public.events; m public.missions; k jsonb; old public.mission_submissions; ok boolean;
begin
  select * into e from public.events where id=p_event for share;
  if e.status is distinct from 'running' or e.ends_at<=now() then raise exception 'Event tidak sedang berlangsung'; end if;
  if not exists(select 1 from public.class_enrollments where class_id=e.class_id and student_id=auth.uid()) then raise exception 'Bukan kelasmu'; end if;
  select * into m from public.missions where id=p_mission and chapter_id=e.chapter_id;
  if m.id is null or char_length(trim(p_answer)) not between 1 and 2000 then raise exception 'Jawaban tidak valid'; end if;
  if exists(select 1 from public.missions x where x.chapter_id=e.chapter_id and x.position<m.position and not exists(select 1 from public.mission_submissions s where s.event_id=e.id and s.mission_id=x.id and s.user_id=auth.uid() and coalesce(s.score,1)>0)) then raise exception 'Selesaikan lokasi sebelumnya'; end if;
  select answer into k from public.mission_keys where mission_id=m.id;
  ok := k is null or k#>>'{}'=p_answer;
  select * into old from public.mission_submissions where event_id=e.id and mission_id=m.id and user_id=auth.uid() for update;
  if old.id is null then
    insert into public.event_participants(event_id,user_id) values(e.id,auth.uid()) on conflict do nothing;
    insert into public.mission_submissions(event_id,mission_id,user_id,answer,score) values(e.id,m.id,auth.uid(),to_jsonb(trim(p_answer)),case when k is null then null when ok then 100 else 0 end);
  elsif old.score=0 and ok then
    update public.mission_submissions set answer=to_jsonb(p_answer), score=50 where id=old.id;
  end if;
  return ok;
end $$;
revoke execute on function submit_answer(uuid,uuid,text) from public, anon;
grant execute on function submit_answer(uuid,uuid,text) to authenticated;

create or replace function get_missions(p_event uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare e public.events; teacher boolean;
begin
  select * into e from public.events where id=p_event;
  teacher := exists(select 1 from public.classes where id=e.class_id and teacher_id=auth.uid());
  if not teacher and (e.status='draft' or not exists(select 1 from public.class_enrollments where class_id=e.class_id and student_id=auth.uid())) then raise exception 'Belum bisa dibuka'; end if;
  return jsonb_build_object('me',(select jsonb_build_object('job',profession_id,'avatar',avatar) from public.characters where user_id=auth.uid()),
    'missions',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'title',m.title,'text',m.prompt->>'text','options',m.prompt->'options','place',m.prompt->>'place','who',m.prompt->>'who',
        'solved',s.id is not null and coalesce(s.score,1)>0,'score',s.score,
        'reward',case when s.score>0 then k.reward end) order by m.position),'[]'::jsonb)
      from public.missions m left join public.mission_keys k on k.mission_id=m.id
      left join public.mission_submissions s on s.mission_id=m.id and s.event_id=e.id and s.user_id=auth.uid() where m.chapter_id=e.chapter_id),
    'progress',case when teacher then (select coalesce(jsonb_agg(jsonb_build_object('name',p.display_name,
        'done',(select count(*) from public.mission_submissions s where s.event_id=e.id and s.user_id=p.id and coalesce(s.score,1)>0),
        'points',(select coalesce(sum(s.score),0) from public.mission_submissions s where s.event_id=e.id and s.user_id=p.id),
        'essay',(select s.answer#>>'{}' from public.mission_submissions s where s.event_id=e.id and s.user_id=p.id and s.score is null limit 1)) order by p.display_name),'[]'::jsonb)
      from public.class_enrollments x join public.profiles p on p.id=x.student_id where x.class_id=e.class_id) end);
end $$;