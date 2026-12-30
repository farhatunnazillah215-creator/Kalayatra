grant select on professions to authenticated;
grant select, insert, update on characters to authenticated;
create policy professions_read on professions for select to authenticated using (true);
create policy character_read on characters for select to authenticated using (user_id = (select auth.uid()));
create policy character_insert on characters for insert to authenticated with check (user_id = (select auth.uid()));
create policy character_update on characters for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
