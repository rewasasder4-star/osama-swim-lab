-- ================================================================
-- Swim Academy — LAB (sandbox) database schema
-- Generated from the lab Supabase project (gyytvvdpcjpwmamlwxru) on 2026-12-14
-- Contains: enums, sequences, tables, constraints, indexes, functions, triggers,
--           row level security flags, policies and table grants.
-- Sample rows are NOT included (see README.md for the sample logins).
-- ================================================================

Pager usage is off.
-- ===== ENUMS =====
CREATE TYPE public.app_role AS ENUM ('guardian', 'captain');
CREATE TYPE public.session_status AS ENUM ('scheduled', 'attended', 'absent', 'cancelled');

-- ===== SEQUENCES =====
CREATE SEQUENCE public.p_groups_id_seq;

-- ===== TABLES =====
CREATE TABLE public.bookings (id uuid NOT NULL DEFAULT gen_random_uuid(), child_id uuid NOT NULL, program text, place text, group_name text, days_of_week smallint[] NOT NULL DEFAULT '{0,2,4}'::smallint[], slot_time time without time zone, starts_on date, ends_on date, price numeric(10,2), status text NOT NULL DEFAULT 'active'::text, created_at timestamp with time zone NOT NULL DEFAULT now(), sessions_total integer NOT NULL DEFAULT 12, slot_times time without time zone[]);
CREATE TABLE public.children (id uuid NOT NULL DEFAULT gen_random_uuid(), guardian_id uuid NOT NULL, full_name text NOT NULL, birth_date date, age_years integer, program text, place text, group_name text, preferred_slot text, level text, active boolean NOT NULL DEFAULT true, created_at timestamp with time zone NOT NULL DEFAULT now(), sessions_total integer NOT NULL DEFAULT 12);
CREATE TABLE public.email_deliveries (notification_id uuid NOT NULL, status text NOT NULL DEFAULT 'queued'::text, attempts integer NOT NULL DEFAULT 0, last_error text, provider_message_id text, sent_at timestamp with time zone, created_at timestamp with time zone NOT NULL DEFAULT now(), updated_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.guardian_consents (id uuid NOT NULL DEFAULT gen_random_uuid(), guardian_id uuid NOT NULL, child_id uuid, agreed_by text NOT NULL, agreed_at timestamp with time zone NOT NULL DEFAULT now(), consent_version text NOT NULL, consent_text_hash text, created_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.guardians (id uuid NOT NULL DEFAULT gen_random_uuid(), user_id uuid, full_name text NOT NULL, phone text, email text, created_at timestamp with time zone NOT NULL DEFAULT now(), status text NOT NULL DEFAULT 'pending'::text);
CREATE TABLE public.monthly_test_scores (id uuid NOT NULL DEFAULT gen_random_uuid(), test_id uuid NOT NULL, skill_id uuid NOT NULL, score smallint, not_taken boolean NOT NULL DEFAULT false, created_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.monthly_tests (id uuid NOT NULL DEFAULT gen_random_uuid(), child_id uuid NOT NULL, test_month date NOT NULL, level text, notes text, created_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.notifications (id uuid NOT NULL DEFAULT gen_random_uuid(), user_id uuid NOT NULL, title text NOT NULL, body text NOT NULL, kind text NOT NULL, read_at timestamp with time zone, created_at timestamp with time zone NOT NULL DEFAULT now(), child_id uuid, booking_id uuid);
CREATE TABLE public.p_captains (mobile text NOT NULL, is_owner boolean NOT NULL DEFAULT false);
CREATE TABLE public.p_children (id uuid NOT NULL DEFAULT gen_random_uuid(), guardian_id uuid NOT NULL, name text NOT NULL, age integer, group_id integer, status text NOT NULL DEFAULT 'none'::text, created_at timestamp with time zone NOT NULL DEFAULT now(), sub_total integer NOT NULL DEFAULT 12, archived_at timestamp with time zone, cycle_started_at timestamp with time zone);
CREATE TABLE public.p_groups (id integer NOT NULL DEFAULT nextval('p_groups_id_seq'::regclass), size integer NOT NULL, days text[] NOT NULL, hour integer NOT NULL, seed_names text[] NOT NULL DEFAULT '{}'::text[], created_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.p_guardians (id uuid NOT NULL, name text NOT NULL DEFAULT 'ولي أمر'::text, mobile text NOT NULL, created_at timestamp with time zone NOT NULL DEFAULT now(), archived_at timestamp with time zone);
CREATE TABLE public.p_invites (id uuid NOT NULL DEFAULT gen_random_uuid(), code text NOT NULL, note text, created_by text, created_at timestamp with time zone NOT NULL DEFAULT now(), expires_at timestamp with time zone NOT NULL DEFAULT (now() + '14 days'::interval), used_by uuid, used_at timestamp with time zone, cancelled_at timestamp with time zone, used_name text, used_mobile text);
CREATE TABLE public.p_pay_methods (kind text NOT NULL, numbers text[] NOT NULL DEFAULT '{}'::text[], updated_at timestamp with time zone NOT NULL DEFAULT now(), pay_link text, hidden boolean NOT NULL DEFAULT false);
CREATE TABLE public.p_photos (owner_kind text NOT NULL, owner_id uuid NOT NULL, mime text NOT NULL DEFAULT 'image/jpeg'::text, data text NOT NULL, updated_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.p_prices (size integer NOT NULL, full_price integer NOT NULL, half_price integer NOT NULL, updated_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.p_requests (id uuid NOT NULL DEFAULT gen_random_uuid(), child_id uuid, guardian_id uuid, group_id integer, size integer, days text[], hour integer, amount integer, method text, status text NOT NULL DEFAULT 'sent'::text, created_at timestamp with time zone NOT NULL DEFAULT now(), kind text NOT NULL DEFAULT 'book'::text, from_group_id bigint, plan text NOT NULL DEFAULT 'full'::text, pay_number text, confirmed_by text, confirmed_at timestamp with time zone);
CREATE TABLE public.p_sessions (id uuid NOT NULL DEFAULT gen_random_uuid(), group_id integer, date date NOT NULL, att jsonb NOT NULL DEFAULT '{}'::jsonb);
CREATE TABLE public.p_tests (id uuid NOT NULL DEFAULT gen_random_uuid(), child_id uuid, month text, score numeric, scores jsonb DEFAULT '{}'::jsonb, created_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.post_reactions (post_id uuid NOT NULL, user_id uuid NOT NULL DEFAULT auth.uid(), kind text NOT NULL, created_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.posts (id uuid NOT NULL DEFAULT gen_random_uuid(), caption text, media_type text NOT NULL, storage_path text NOT NULL, created_at timestamp with time zone NOT NULL DEFAULT now(), created_by uuid NOT NULL DEFAULT auth.uid());
CREATE TABLE public.profiles (id uuid NOT NULL, role app_role NOT NULL DEFAULT 'guardian'::app_role, full_name text, phone text, created_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.reports (id uuid NOT NULL DEFAULT gen_random_uuid(), child_id uuid NOT NULL, month date NOT NULL, attendance_present integer, attendance_total integer, skills_summary text, captain_note text, next_step text, status text NOT NULL DEFAULT 'draft'::text, created_at timestamp with time zone NOT NULL DEFAULT now(), updated_at timestamp with time zone NOT NULL DEFAULT now(), sent_at timestamp with time zone, booking_id uuid, period_start date, period_end date);
CREATE TABLE public.schedule_requests (id uuid NOT NULL DEFAULT gen_random_uuid(), child_id uuid NOT NULL, guardian_id uuid, from_days integer[], from_times time without time zone[], to_days integer[] NOT NULL, to_times time without time zone[] NOT NULL, status text NOT NULL DEFAULT 'pending'::text, created_at timestamp with time zone NOT NULL DEFAULT now(), decided_at timestamp with time zone);
CREATE TABLE public.sessions (id uuid NOT NULL DEFAULT gen_random_uuid(), booking_id uuid NOT NULL, child_id uuid NOT NULL, session_date date NOT NULL, slot_time time without time zone NOT NULL, entry_at timestamp with time zone, exit_at timestamp with time zone, status session_status NOT NULL DEFAULT 'scheduled'::session_status, notes text, created_at timestamp with time zone NOT NULL DEFAULT now(), attendance text, attendance_note text, marked_at timestamp with time zone, marked_by uuid);
CREATE TABLE public.skill_groups (id smallint NOT NULL, name_ar text NOT NULL, "position" smallint NOT NULL, created_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.skills (id uuid NOT NULL DEFAULT gen_random_uuid(), group_id smallint NOT NULL, "position" smallint NOT NULL, label_ar text NOT NULL, active boolean NOT NULL DEFAULT true, created_at timestamp with time zone NOT NULL DEFAULT now());
CREATE TABLE public.zz_defs (name text, def text);

-- ===== CONSTRAINTS =====
ALTER TABLE public.p_captains ADD CONSTRAINT p_captains_pkey PRIMARY KEY (mobile);
ALTER TABLE public.p_children ADD CONSTRAINT p_children_pkey PRIMARY KEY (id);
ALTER TABLE public.p_groups ADD CONSTRAINT p_groups_size_check CHECK (((size >= 1) AND (size <= 5)));
ALTER TABLE public.p_groups ADD CONSTRAINT p_groups_pkey PRIMARY KEY (id);
ALTER TABLE public.p_guardians ADD CONSTRAINT p_guardians_pkey PRIMARY KEY (id);
ALTER TABLE public.p_guardians ADD CONSTRAINT p_guardians_mobile_key UNIQUE (mobile);
ALTER TABLE public.p_invites ADD CONSTRAINT p_invites_pkey PRIMARY KEY (id);
ALTER TABLE public.p_invites ADD CONSTRAINT p_invites_code_key UNIQUE (code);
ALTER TABLE public.p_pay_methods ADD CONSTRAINT p_pay_methods_pkey PRIMARY KEY (kind);
ALTER TABLE public.p_photos ADD CONSTRAINT p_photos_pkey PRIMARY KEY (owner_kind, owner_id);
ALTER TABLE public.p_prices ADD CONSTRAINT p_prices_full_price_check CHECK ((full_price > 0));
ALTER TABLE public.p_prices ADD CONSTRAINT p_prices_half_price_check CHECK ((half_price > 0));
ALTER TABLE public.p_prices ADD CONSTRAINT p_prices_size_check CHECK (((size >= 1) AND (size <= 5)));
ALTER TABLE public.p_prices ADD CONSTRAINT p_prices_pkey PRIMARY KEY (size);
ALTER TABLE public.p_requests ADD CONSTRAINT p_requests_pkey PRIMARY KEY (id);
ALTER TABLE public.p_sessions ADD CONSTRAINT p_sessions_pkey PRIMARY KEY (id);
ALTER TABLE public.p_tests ADD CONSTRAINT p_tests_pkey PRIMARY KEY (id);
ALTER TABLE public.p_children ADD CONSTRAINT p_children_group_id_fkey FOREIGN KEY (group_id) REFERENCES p_groups(id);
ALTER TABLE public.p_children ADD CONSTRAINT p_children_guardian_id_fkey FOREIGN KEY (guardian_id) REFERENCES p_guardians(id) ON DELETE CASCADE;
ALTER TABLE public.p_guardians ADD CONSTRAINT p_guardians_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.p_requests ADD CONSTRAINT p_requests_child_id_fkey FOREIGN KEY (child_id) REFERENCES p_children(id) ON DELETE CASCADE;
ALTER TABLE public.p_requests ADD CONSTRAINT p_requests_guardian_id_fkey FOREIGN KEY (guardian_id) REFERENCES p_guardians(id) ON DELETE CASCADE;
ALTER TABLE public.p_sessions ADD CONSTRAINT p_sessions_group_id_fkey FOREIGN KEY (group_id) REFERENCES p_groups(id) ON DELETE CASCADE;
ALTER TABLE public.p_tests ADD CONSTRAINT p_tests_child_id_fkey FOREIGN KEY (child_id) REFERENCES p_children(id) ON DELETE CASCADE;

-- ===== INDEXES =====
CREATE UNIQUE INDEX p_sessions_group_date_uniq ON public.p_sessions USING btree (group_id, date);

-- ===== FUNCTIONS =====
CREATE OR REPLACE FUNCTION public.apply_schedule(p_child uuid, p_days integer[], p_times time without time zone[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$declare b public.bookings;tot int;used int;need int;n int:=0;d date:=current_date;pos int;begin if not public.is_captain() then raise exception 'not_captain'; end if;select * into b from public.bookings where child_id=p_child and lower(status)<>'cancelled' order by created_at desc limit 1; if b.id is null then raise exception 'no_booking'; end if; tot:=coalesce(b.sessions_total,12); select count(*) into used from public.sessions where child_id=p_child and attendance is not null;delete from public.sessions where booking_id=b.id and attendance is null and session_date>=current_date; update public.bookings set days_of_week=p_days,slot_times=p_times,slot_time=p_times[1],starts_on=current_date where id=b.id; need:=greatest(0,tot-used);while n<need and d<current_date+400 loop pos:=array_position(p_days,extract(dow from d)::int); if pos is not null then insert into public.sessions(booking_id,child_id,session_date,slot_time) values(b.id,p_child,d,coalesce(p_times[pos],p_times[1])); n:=n+1; end if; d:=d+1; end loop; update public.bookings set ends_on=d-1 where id=b.id; return n; end$function$
;
CREATE OR REPLACE FUNCTION public.booking_pattern_ok(p_days smallint[], p_times time without time zone[])
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select p_days is not null and cardinality(p_days)=3 and p_days <@ array[0,1,2,3,4,6]::smallint[]
     and (select count(distinct d) from unnest(p_days) d)=3
     and p_times is not null and cardinality(p_times)=3
     and not exists (select 1 from unnest(p_times) t where t < '13:00'::time or t > '18:00'::time);
$function$
;
CREATE OR REPLACE FUNCTION public.bookings_cancel_sessions()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.status = 'cancelled' and old.status is distinct from 'cancelled' then
    update public.sessions set status='cancelled' where booking_id=new.id and session_date >= current_date and status='scheduled' and attendance is null;
  end if;
  return null;
end $function$
;
CREATE OR REPLACE FUNCTION public.bookings_client_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.is_captain() then
    new.status := 'pending';
    new.ends_on := null;
    new.sessions_total := least(greatest(coalesce(new.sessions_total, 12), 1), 64);
  end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.bookings_rebuild_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if coalesce(current_setting('app.no_rebuild', true),'0') = '1' then return null; end if;
  if new.days_of_week is distinct from old.days_of_week or new.slot_times is distinct from old.slot_times
     or new.starts_on is distinct from old.starts_on then
    perform public.rebuild_future_sessions(new.id);
  end if;
  return null;
end $function$
;
CREATE OR REPLACE FUNCTION public.bookings_slot_mirror()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
begin
  if new.slot_times is not null and cardinality(new.slot_times) > 0 then new.slot_time := new.slot_times[1]; end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.captain_update_child(p_child uuid, p_name text, p_age integer, p_program text, p_group text, p_total integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ begin if not public.is_captain() then raise exception 'not captain' using errcode='42501'; end if; update public.children set full_name = coalesce(nullif(p_name,''), full_name), age_years = coalesce(p_age, age_years), program = coalesce(p_program, program), group_name = coalesce(p_group, group_name), sessions_total = coalesce(p_total, sessions_total) where id = p_child; end $function$
;
CREATE OR REPLACE FUNCTION public.children_client_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ begin if public.is_captain() then return new; end if; if tg_op='INSERT' then new.program:=null;new.place:=null;new.group_name:=null;new.level:=null;new.sessions_total:=12; return new; end if; if (new.program,new.place,new.group_name,new.level,new.sessions_total,new.active,new.guardian_id) is distinct from (old.program,old.place,old.group_name,old.level,old.sessions_total,old.active,old.guardian_id) then raise exception 'captain_only' using errcode='42501'; end if; return new; end $function$
;
CREATE OR REPLACE FUNCTION public.delete_guardian_auth_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
begin
  if old.user_id is not null then
    delete from auth.users where id = old.user_id;
  end if;
  return old;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.expiring_bookings(p_days integer DEFAULT 14, p_min_sessions integer DEFAULT 4)
 RETURNS TABLE(booking_id uuid, child_id uuid, child_name text, program text, ends_on date, days_left integer, sessions_left bigint, sessions_total integer)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  with s as (
    select b.id, b.child_id, c.full_name as child_name, b.program, b.ends_on,
           (b.ends_on - current_date) as days_left,
           (select count(*) from public.sessions x where x.booking_id=b.id and x.session_date >= current_date and x.status='scheduled') as sessions_left,
           b.sessions_total
    from public.bookings b join public.children c on c.id=b.child_id
    where b.status in ('active','pending'))
  select id, child_id, child_name, program, ends_on, days_left, sessions_left, sessions_total
  from s
  where (ends_on is not null and ends_on <= current_date + coalesce(p_days,14))
     or sessions_left < coalesce(p_min_sessions,4)
  order by ends_on nulls last, child_name;
$function$
;
CREATE OR REPLACE FUNCTION public.generate_booking_sessions()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  perform public.generate_sessions_for_booking(new.id);
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.generate_sessions_for_booking(p_booking_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare b public.bookings%rowtype; v_days int2[]; v_times time[]; v_day date; v_start date; v_last date;
        v_target int; v_count int:=0; v_scanned int:=0; v_dow int; v_idx int; v_time time;
begin
  select * into b from public.bookings where id=p_booking_id;
  if not found then return 0; end if;
  if exists (select 1 from public.sessions s where s.booking_id=b.id) then return 0; end if;
  v_days := b.days_of_week; v_times := b.slot_times;
  v_start := coalesce(b.starts_on, current_date);
  v_target := coalesce(b.sessions_total, 12);
  v_day := v_start;
  loop
    exit when v_count >= v_target;
    exit when v_scanned >= 400;
    v_dow := extract(dow from v_day)::int;
    v_idx := array_position(v_days, v_dow::smallint);
    if v_idx is not null then
      v_time := coalesce(v_times[v_idx], b.slot_time);
      insert into public.sessions (booking_id, child_id, session_date, slot_time, status)
      values (b.id, b.child_id, v_day, v_time, 'scheduled');
      v_count := v_count + 1; v_last := v_day;
    end if;
    v_day := v_day + 1; v_scanned := v_scanned + 1;
  end loop;
  if v_count < v_target then
    raise exception 'could not place % sessions from % within 400 days for the chosen days', v_target, v_start using errcode='22023';
  end if;
  perform set_config('app.no_rebuild','1',true);
  update public.bookings set ends_on = v_last, sessions_total = v_count where id = b.id;
  perform set_config('app.no_rebuild','0',true);
  return v_count;
end $function$
;
CREATE OR REPLACE FUNCTION public.is_captain()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
            select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'captain');
            $function$
;
CREATE OR REPLACE FUNCTION public.is_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$ select coalesce(auth.uid() = 'aa092395-c67f-4066-a979-d598b799ff88'::uuid, false) $function$
;
CREATE OR REPLACE FUNCTION public.my_child_count()
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select count(*)::int from public.children where guardian_id = (select g.id from public.guardians g where g.user_id = auth.uid() limit 1);
$function$
;
CREATE OR REPLACE FUNCTION public.my_guardian_email()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select g.email from public.guardians g where g.user_id = auth.uid() $function$
;
CREATE OR REPLACE FUNCTION public.my_guardian_id()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select g.id from public.guardians g where g.user_id = auth.uid() and g.status = 'approved' limit 1;
$function$
;
CREATE OR REPLACE FUNCTION public.my_guardian_id_own()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select g.id from public.guardians g where g.user_id = auth.uid() limit 1;
$function$
;
CREATE OR REPLACE FUNCTION public.my_guardian_status()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select g.status from public.guardians g where g.user_id = auth.uid() limit 1;
$function$
;
CREATE OR REPLACE FUNCTION public.my_role()
 RETURNS app_role
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select p.role from public.profiles p where p.id = auth.uid() $function$
;
CREATE OR REPLACE FUNCTION public.notify_booking_cancelled()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_guardian uuid;
  v_child text;
begin
  if new.status is distinct from 'cancelled' then return new; end if;
  if tg_op = 'UPDATE' and old.status is not distinct from new.status then return new; end if;

  if exists (select 1 from public.notifications n
             where n.kind = 'booking_cancelled' and n.booking_id = new.id) then
    return new;
  end if;

  select g.user_id, c.full_name into v_guardian, v_child
  from public.children c
  join public.guardians g on g.id = c.guardian_id
  where c.id = new.child_id;

  if v_guardian is null then return new; end if;

  insert into public.notifications (user_id, title, body, kind, child_id, booking_id)
  values (v_guardian,
          'تم إلغاء الحجز',
          'تم إلغاء حجز ' || coalesce(v_child, 'طفلك') || ' في ' || coalesce(new.group_name, new.program, 'السباحة') || '.',
          'booking_cancelled', new.child_id, new.id);
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.notify_booking_confirmed()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_guardian uuid;
  v_child text;
begin
  if tg_op = 'INSERT' then
    if new.status is null or new.status not in ('active','confirmed') then return new; end if;
  else
    if new.status is null or new.status not in ('active','confirmed') then return new; end if;
    if old.status is not distinct from new.status then return new; end if;
  end if;

  if exists (select 1 from public.notifications n
             where n.kind = 'booking_confirmed' and n.booking_id = new.id) then
    return new;
  end if;

  select g.user_id, c.full_name into v_guardian, v_child
  from public.children c
  join public.guardians g on g.id = c.guardian_id
  where c.id = new.child_id;

  if v_guardian is null then return new; end if;

  insert into public.notifications (user_id, title, body, kind, child_id, booking_id)
  values (v_guardian,
          'تم تأكيد الحجز',
          'تم تأكيد حجز ' || coalesce(v_child, 'طفلك') || ' في ' || coalesce(new.group_name, new.program, 'السباحة') || '.',
          'booking_confirmed', new.child_id, new.id);
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.notify_subscription_ended()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_remaining int;
  v_guardian uuid;
  v_child text;
begin
  if tg_op <> 'UPDATE' then return new; end if;
  if new.status is null or new.status not in ('attended','absent','cancelled') then return new; end if;
  if old.status is not distinct from new.status then return new; end if;

  select count(*) into v_remaining
  from public.sessions s
  where s.status = 'scheduled'
    and ((new.booking_id is not null and s.booking_id = new.booking_id)
      or (new.booking_id is null and s.child_id = new.child_id));

  if v_remaining > 0 then return new; end if;

  if exists (select 1 from public.notifications n
             where n.kind = 'subscription_ended'
               and ((new.booking_id is not null and n.booking_id = new.booking_id)
                 or (new.booking_id is null and n.booking_id is null and n.child_id = new.child_id))) then
    return new;
  end if;

  select g.user_id, c.full_name into v_guardian, v_child
  from public.children c
  join public.guardians g on g.id = c.guardian_id
  where c.id = new.child_id;

  if v_guardian is null then return new; end if;

  insert into public.notifications (user_id, title, body, kind, child_id, booking_id)
  values (v_guardian,
          'انتهت حصص الاشتراك',
          'انتهت حصص ' || coalesce(v_child, 'طفلك') || '. يمكنك تجديد الاشتراك من صفحة الحجز.',
          'subscription_ended', new.child_id, new.booking_id);
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.p_abort_signup()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null then raise exception 'مش مسجل'; end if;
  if exists (select 1 from public.p_guardians g where g.id = auth.uid()) then raise exception 'فيه حساب بالفعل'; end if;
  delete from auth.users where id = auth.uid();
end $function$
;
CREATE OR REPLACE FUNCTION public.p_am_captain()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select exists ( select 1 from public.p_captains c join public.p_guardians g on g.mobile = c.mobile where g.id = auth.uid() ) or exists ( select 1 from public.profiles p where p.id = auth.uid() and p.role = 'captain' ); $function$
;
CREATE OR REPLACE FUNCTION public.p_am_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select exists (select 1 from public.p_captains c join public.p_guardians g on g.mobile = c.mobile where g.id = auth.uid() and c.is_owner = true); $function$
;
CREATE OR REPLACE FUNCTION public.p_archive_child(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'الكابتن بس'; end if;
  update p_children set archived_at = coalesce(archived_at, now()) where id = p_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_archive_guardian(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'الكابتن بس'; end if;
  if exists (select 1 from p_captains c join p_guardians g on g.mobile = c.mobile where g.id = p_id and c.is_owner = true) then raise exception 'صاحب الحساب مش بيتم أرشفته'; end if;
  update p_guardians set archived_at = coalesce(archived_at, now()) where id = p_id;
  update p_children set archived_at = coalesce(archived_at, now()) where guardian_id = p_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_cancel_request(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r public.p_requests;
begin
  select * into r from public.p_requests where id = p_id;
  if r.id is null then raise exception 'الطلب مش موجود'; end if;
  if r.guardian_id <> auth.uid() then raise exception 'الطلب ده مش بتاعك'; end if;
  if r.status <> 'sent' then raise exception 'الطلب مش مستني موافقة'; end if;
  delete from public.p_requests where id = p_id;
  perform set_config('p.allow_child','1',true);
  update public.p_children set status = 'none' where id = r.child_id and status = 'pending';
end $function$
;
CREATE OR REPLACE FUNCTION public.p_captain_abort(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'مش مسموح'; end if;
  if exists (select 1 from public.p_guardians g where g.id = p_id) then raise exception 'الحساب مكتمل'; end if;
  delete from auth.users where id = p_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_captain_new(p_id uuid, p_name text, p_mobile text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'مش مسموح'; end if;
  if p_id is null or btrim(coalesce(p_name,'')) = '' or btrim(coalesce(p_mobile,'')) = '' then raise exception 'بيانات ناقصة'; end if;
  if exists (select 1 from public.p_guardians g where g.id = p_id) then raise exception 'فيه حساب بالفعل'; end if;
  perform set_config('p.invite_ok','1',true);
  insert into public.p_guardians(id, name, mobile) values (p_id, btrim(p_name), btrim(p_mobile));
  insert into public.p_captains(mobile) values (btrim(p_mobile)) on conflict (mobile) do nothing;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_captains_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_owner(), false) then
    raise exception 'الكباتن لصاحب الحساب بس';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_child_attendance()
 RETURNS TABLE(child_id uuid, total integer, attended integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select c.id as child_id, coalesce(c.sub_total, 12) as total, (select count(*)::int from public.p_sessions s where s.group_id = c.group_id and (c.cycle_started_at is null or s.date >= c.cycle_started_at::date) and s.att is not null and s.att ? c.id::text and coalesce(s.att ->> c.id::text, '') in ('present','attended','true')) as attended from public.p_children c where c.guardian_id = auth.uid() or public.p_am_captain(); $function$
;
CREATE OR REPLACE FUNCTION public.p_child_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare gsize int; gtaken int; is_cap boolean; allow text;
begin
  is_cap := coalesce(public.p_am_captain(), false);
  allow := coalesce(current_setting('p.allow_child', true), '');
  if tg_op = 'UPDATE' and not is_cap and allow <> '1' then
    new.status := old.status; new.group_id := old.group_id; new.sub_total := old.sub_total;
  end if;
  if new.status = 'active' and new.group_id is not null then
    select g.size into gsize from public.p_groups g where g.id = new.group_id;
    gtaken := public.p_group_taken(new.group_id)
      - (case when tg_op = 'UPDATE' and old.status = 'active' and old.group_id = new.group_id then 1 else 0 end)
      - (case when exists (select 1 from public.p_requests r where r.child_id = new.id and r.status in ('sent','approved') and r.group_id = new.group_id) then 1 else 0 end);
    if gsize is not null and gtaken >= gsize then raise exception 'المجموعة دي اتملت'; end if;
  end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_children_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ begin if public.p_am_captain() then return new; end if; if tg_op = 'INSERT' then new.group_id := null; new.sub_total := 12; if new.status is null or new.status not in ('none','pending') then new.status := 'none'; end if; return new; end if; if new.group_id is distinct from old.group_id or new.sub_total is distinct from old.sub_total or new.guardian_id is distinct from old.guardian_id then raise exception 'captain_only' using errcode='42501'; end if; if new.status is distinct from old.status and new.status <> 'pending' then raise exception 'captain_only' using errcode='42501'; end if; return new; end $function$
;
CREATE OR REPLACE FUNCTION public.p_children_guard_cap()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_del_child(p_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'الكابتن بس اللي يقدر يحذف'; end if;
  if not exists (select 1 from p_children where id = p_id) then return false; end if;
  delete from p_tests where child_id = p_id;
  delete from p_requests where child_id = p_id;
  update p_sessions set att = coalesce(att, '{}'::jsonb) - (p_id::text) where (att ? (p_id::text));
  delete from p_children where id = p_id;
  return true;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_del_guardian(p_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare k uuid;
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'الكابتن بس اللي يقدر يحذف'; end if;
  if exists (select 1 from p_captains c join p_guardians g on g.mobile = c.mobile where g.id = p_id) then
    raise exception 'حساب كابتن مش بيتمسح من هنا';
  end if;
  if not exists (select 1 from p_guardians where id = p_id) then return false; end if;
  for k in select id from p_children where guardian_id = p_id loop
    delete from p_tests where child_id = k;
    delete from p_requests where child_id = k;
    update p_sessions set att = coalesce(att, '{}'::jsonb) - (k::text) where (att ? (k::text));
  end loop;
  delete from p_requests where guardian_id = p_id;
  delete from p_children where guardian_id = p_id;
  delete from p_guardians where id = p_id;
  delete from auth.users where id = p_id;
  return true;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_erase_child(p_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_owner(), false) then raise exception 'المسح النهائي لصاحب الحساب بس'; end if;
  return public.p_del_child(p_id);
end $function$
;
CREATE OR REPLACE FUNCTION public.p_erase_guardian(p_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_owner(), false) then raise exception 'المسح النهائي لصاحب الحساب بس'; end if;
  return public.p_del_guardian(p_id);
end $function$
;
CREATE OR REPLACE FUNCTION public.p_group_counts()
 RETURNS TABLE(group_id integer, taken integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select g.id, public.p_group_taken(g.id) from public.p_groups g order by g.id;
$function$
;
CREATE OR REPLACE FUNCTION public.p_group_load()
 RETURNS TABLE(group_id integer, taken integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select g.id as group_id, count(c.id)::int as taken from public.p_groups g left join public.p_children c on c.group_id = g.id and c.archived_at is null group by g.id; $function$
;
CREATE OR REPLACE FUNCTION public.p_group_taken(p_gid integer)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce((select coalesce(array_length(g.seed_names,1),0) from public.p_groups g where g.id=p_gid),0)
       + coalesce((select count(*) from public.p_children c where c.group_id=p_gid and c.status='active'),0)
       + coalesce((select count(*) from public.p_requests r where r.group_id=p_gid and r.status in ('sent','approved') and coalesce(r.kind,'new') <> 'change'),0);
$function$
;
CREATE OR REPLACE FUNCTION public.p_guardian_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if coalesce(current_setting('p.invite_ok', true), '') <> '1' and not coalesce(public.p_am_captain(), false) then
    raise exception 'محتاج كود دعوة';
  end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_guardians_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if exists (select 1 from public.p_captains c where c.mobile = old.mobile) then
    if not (coalesce(public.p_am_owner(), false) or old.id = auth.uid()) then
      raise exception 'حساب كابتن — صاحب الحساب بس اللي يعدّل فيه';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_invite_cancel(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r public.p_invites;
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'مش مسموح'; end if;
  select * into r from public.p_invites where id = p_id;
  if r.id is null then raise exception 'الكود مش موجود'; end if;
  if r.used_at is not null then raise exception 'الكود ده اتستخدم — مش ينفع يتلغي'; end if;
  update public.p_invites set cancelled_at = now() where id = p_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_invite_delete(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'مش مسموح'; end if;
  delete from public.p_invites where id = p_id;
  if not found then raise exception 'الكود مش موجود'; end if;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_invite_list()
 RETURNS TABLE(id uuid, code text, note text, state text, created_at timestamp with time zone, expires_at timestamp with time zone, used_at timestamp with time zone, used_name text, used_mobile text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'مش مسموح'; end if;
  return query
    select i.id, i.code, i.note,
      case when i.cancelled_at is not null then 'cancelled'
           when i.used_at is not null then 'used'
           when i.expires_at < now() then 'expired'
           else 'ok' end as state,
      i.created_at, i.expires_at, i.used_at,
      coalesce(i.used_name, g.name) as used_name,
      coalesce(i.used_mobile, g.mobile) as used_mobile
    from public.p_invites i left join public.p_guardians g on g.id = i.used_by
    order by i.created_at desc;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_invite_new(p_note text DEFAULT NULL::text, p_days integer DEFAULT 14)
 RETURNS p_invites
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare c text; n int := 0; alph text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; rec public.p_invites;
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'مش مسموح'; end if;
  loop
    c := '';
    for k in 1..6 loop c := c || substr(alph, 1 + floor(random() * length(alph))::int, 1); end loop;
    exit when not exists (select 1 from public.p_invites where code = c);
    n := n + 1;
    if n > 60 then raise exception 'مش قادر يعمل كود، جرّب تاني'; end if;
  end loop;
  insert into public.p_invites(code, note, created_by, expires_at)
  values (c, nullif(btrim(coalesce(p_note,'')),''), (select g.name from public.p_guardians g where g.id = auth.uid()),
          now() + make_interval(days => greatest(1, least(90, coalesce(p_days, 14)))))
  returning * into rec;
  return rec;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_invite_state(p_code text)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case
    when p_code is null or length(btrim(p_code)) = 0 then 'empty'
    when not exists (select 1 from public.p_invites i where upper(i.code) = upper(btrim(p_code))) then 'unknown'
    when (select i.cancelled_at is not null from public.p_invites i where upper(i.code) = upper(btrim(p_code))) then 'cancelled'
    when (select i.used_at is not null from public.p_invites i where upper(i.code) = upper(btrim(p_code))) then 'used'
    when (select i.expires_at < now() from public.p_invites i where upper(i.code) = upper(btrim(p_code))) then 'expired'
    else 'ok' end;
$function$
;
CREATE OR REPLACE FUNCTION public.p_my_sessions()
 RETURNS TABLE(id uuid, group_id integer, date date, att jsonb)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select s.id, s.group_id, s.date,
         coalesce((select jsonb_object_agg(e.key, e.value)
                   from jsonb_each(coalesce(s.att, '{}'::jsonb)) e
                   where e.key in (select c.id::text from p_children c where c.guardian_id = auth.uid() and c.archived_at is null)), '{}'::jsonb) as att
  from p_sessions s
  where exists (select 1 from p_children c
                where c.guardian_id = auth.uid() and c.archived_at is null
                  and (c.group_id = s.group_id or (s.att ? c.id::text)));
$function$
;
CREATE OR REPLACE FUNCTION public.p_pay_log()
 RETURNS TABLE(id uuid, child text, guardian text, amount integer, method text, pay_number text, confirmed_by text, confirmed_at timestamp with time zone, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_owner(), false) then raise exception 'عمليات الدفع لصاحب الحساب بس'; end if;
  return query
    select r.id, coalesce(c.name,''), coalesce(g.name,''), r.amount, r.method, r.pay_number, r.confirmed_by, coalesce(r.confirmed_at, r.created_at), r.created_at
    from public.p_requests r
    left join public.p_children c on c.id = r.child_id
    left join public.p_guardians g on g.id = r.guardian_id
    where r.status = 'paid'
    order by coalesce(r.confirmed_at, r.created_at) desc;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_photo_del(p_kind text, p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if p_kind not in ('captain','child') then raise exception 'نوع مش معروف'; end if;
  if not coalesce(public.p_am_captain(), false) then
    if p_kind = 'captain' then
      if p_id <> auth.uid() then raise exception 'بتشيل صورتك انت بس'; end if;
    else
      if not exists (select 1 from public.p_children c where c.id = p_id and c.guardian_id = auth.uid()) then raise exception 'الطفل ده مش بتاعك'; end if;
    end if;
  end if;
  delete from public.p_photos where owner_kind = p_kind and owner_id = p_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_photo_get(p_kind text, p_id uuid)
 RETURNS TABLE(mime text, data text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if p_kind = 'child' then
    if not (coalesce(public.p_am_captain(), false) or exists (select 1 from public.p_children c where c.id = p_id and c.guardian_id = auth.uid())) then
      raise exception 'مش مسموح';
    end if;
  elsif p_kind = 'captain' then
    if not (coalesce(public.p_am_captain(), false) or p_id = auth.uid()) then
      raise exception 'مش مسموح';
    end if;
  else
    raise exception 'نوع مش معروف';
  end if;
  return query select ph.mime, ph.data from public.p_photos ph where ph.owner_kind = p_kind and ph.owner_id = p_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_photo_set(p_kind text, p_id uuid, p_data text, p_mime text DEFAULT 'image/jpeg'::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if p_data is null or length(p_data) < 100 then raise exception 'الصورة مش مظبوطة'; end if;
  if length(p_data) > 400000 then raise exception 'الصورة كبيرة أوي'; end if;
  if p_kind not in ('captain','child') then raise exception 'نوع مش معروف'; end if;
  if p_kind = 'captain' then
    if not exists (select 1 from public.p_guardians g where g.id = p_id) then raise exception 'الحساب مش موجود'; end if;
  else
    if not exists (select 1 from public.p_children c where c.id = p_id) then raise exception 'الطفل مش موجود'; end if;
  end if;
  if not coalesce(public.p_am_captain(), false) then
    if p_kind = 'captain' then
      if p_id <> auth.uid() then raise exception 'بتغيّر صورتك انت بس'; end if;
    else
      if not exists (select 1 from public.p_children c where c.id = p_id and c.guardian_id = auth.uid()) then raise exception 'الطفل ده مش بتاعك'; end if;
    end if;
  end if;
  insert into public.p_photos(owner_kind, owner_id, mime, data, updated_at)
  values (p_kind, p_id, coalesce(p_mime,'image/jpeg'), p_data, now())
  on conflict (owner_kind, owner_id) do update set mime = excluded.mime, data = excluded.data, updated_at = now();
end $function$
;
CREATE OR REPLACE FUNCTION public.p_photos_cleanup()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  delete from public.p_photos where owner_kind = TG_ARGV[0] and owner_id = OLD.id;
  return OLD;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_prices_save(p_full integer[], p_half integer[])
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare i int;
begin
  if not exists (select 1 from public.p_captains c join public.p_guardians g on g.mobile = c.mobile
                 where g.id = auth.uid() and c.is_owner) then
    raise exception 'الأسعار لصاحب الحساب بس';
  end if;
  if coalesce(array_length(p_full,1),0) <> 5 or coalesce(array_length(p_half,1),0) <> 5 then
    raise exception 'لازم ٥ أسعار كامل و٥ نص';
  end if;
  for i in 1..5 loop
    if p_full[i] is null or p_half[i] is null or p_full[i] <= 0 or p_half[i] <= 0 then
      raise exception 'السعر لازم يكون رقم أكبر من صفر';
    end if;
    insert into public.p_prices(size, full_price, half_price, updated_at) values (i, p_full[i], p_half[i], now())
    on conflict (size) do update set full_price = excluded.full_price, half_price = excluded.half_price, updated_at = now();
  end loop;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_redeem_invite(p_code text, p_name text, p_mobile text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare st text; inv public.p_invites;
begin
  if auth.uid() is null then raise exception 'مش مسجل'; end if;
  st := public.p_invite_state(p_code);
  if st = 'empty' then raise exception 'اكتب كود الدعوة اللي الكابتن بعتهولك'; end if;
  if st = 'unknown' then raise exception 'الكود مش صح — راجع الكود مع الكابتن'; end if;
  if st = 'cancelled' then raise exception 'الكود ده ملغي — كلّم الكابتن'; end if;
  if st = 'used' then raise exception 'الكود ده اتستخدم خلاص — كلّم الكابتن'; end if;
  if st = 'expired' then raise exception 'الكود ده انتهت صلاحيته — كلّم الكابتن'; end if;
  if exists (select 1 from public.p_guardians g where g.id = auth.uid()) then raise exception 'فيه حساب بالفعل'; end if;
  select * into inv from public.p_invites i where upper(i.code) = upper(btrim(p_code)) for update;
  perform set_config('p.invite_ok','1',true);
  insert into public.p_guardians(id, name, mobile) values (auth.uid(), btrim(p_name), btrim(p_mobile));
  update public.p_invites
     set used_by = auth.uid(), used_at = now(),
         used_name = btrim(p_name), used_mobile = btrim(p_mobile)
   where id = inv.id;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_req_after()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.status = 'sent' then
    perform set_config('p.allow_child','1',true);
    update public.p_children set status='pending' where id=new.child_id and status='none';
  end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_req_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare gsize int; gdays text[]; ghour int; gtaken int; gbase int; is_cap boolean; knd text;
begin
  is_cap := coalesce(public.p_am_captain(), false);
  if new.status is null then new.status := 'sent'; end if;
  knd := coalesce(new.kind, 'book');
  if not is_cap then
    if not exists (select 1 from public.p_children c where c.id = new.child_id and c.guardian_id = auth.uid()) then
      raise exception 'الطفل ده مش بتاعك';
    end if;
    new.guardian_id := auth.uid();
  end if;
  if new.group_id is not null then
    select g.size, g.days, g.hour into gsize, gdays, ghour from public.p_groups g where g.id = new.group_id;
    if gsize is null then raise exception 'المجموعة مش موجودة'; end if;
    new.size := gsize; new.days := gdays; new.hour := ghour;
  end if;
  if new.size is null or new.size < 1 or new.size > 5 then raise exception 'حجم المجموعة مش مظبوط'; end if;
  if new.plan is null or new.plan not in ('full','half') then new.plan := 'full'; end if;
  if tg_op = 'INSERT' or new.size is distinct from old.size or new.plan is distinct from old.plan then
    select case when new.plan = 'half' then pp.half_price else pp.full_price end
      into new.amount from public.p_prices pp where pp.size = new.size;
    if new.amount is null then raise exception 'سعر الحجم ده مش متسجل'; end if;
  end if;
  if not is_cap and knd not in ('change','renew') then
    if exists (select 1 from public.p_children c where c.id = new.child_id and c.status = 'active') then
      raise exception 'الطفل عنده اشتراك شغال';
    end if;
    if exists (select 1 from public.p_requests r where r.child_id = new.child_id and r.id is distinct from new.id and r.status in ('sent','approved')) then
      raise exception 'فيه طلب مستني للطفل ده بالفعل';
    end if;
  end if;
  if new.status in ('sent','approved') and new.group_id is not null then
    gbase := coalesce((select coalesce(array_length(g.seed_names,1),0) from public.p_groups g where g.id = new.group_id),0)
           + coalesce((select count(*) from public.p_children c where c.group_id = new.group_id and c.status = 'active'),0)
           - (case when tg_op = 'UPDATE' and old.status = 'active' and old.group_id = new.group_id then 1 else 0 end);
    if gbase >= gsize then
      raise exception 'المجموعة دي اتملت';
    end if;
    gtaken := public.p_group_taken(new.group_id)
      - (case when tg_op = 'UPDATE' and old.status in ('sent','approved') and old.group_id = new.group_id then 1 else 0 end);
    if gtaken >= gsize then
      raise exception 'المجموعة فيها طلب مستني موافقة الكابتن';
    end if;
  end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_requests_confirm_trg()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare nm text;
begin
  if new.status = 'paid' and old.status is distinct from 'paid' then
    if new.confirmed_at is null then new.confirmed_at := now(); end if;
    if new.confirmed_by is null then
      select coalesce(g.name,'') || case when g.mobile is null then '' else ' · ' || g.mobile end into nm from public.p_guardians g where g.id = auth.uid();
      new.confirmed_by := coalesce(nm, 'غير معروف');
    end if;
  end if;
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_requests_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ declare g public.p_groups; v_plan text; begin if tg_op = 'UPDATE' then if public.p_am_captain() then return new; end if; raise exception 'captain_only' using errcode='42501'; end if; select * into g from public.p_groups where id = new.group_id; if g.id is null then raise exception 'no_group' using errcode='22023'; end if; if public.p_am_captain() then return new; end if; if not exists (select 1 from public.p_children c where c.id = new.child_id and c.guardian_id = auth.uid()) then raise exception 'not_your_child' using errcode='42501'; end if; new.guardian_id := auth.uid(); new.status := 'sent'; new.size := g.size; new.days := g.days; new.hour := g.hour; v_plan := case when new.plan = 'half' then 'half' else 'full' end; new.plan := v_plan; new.amount := case when v_plan = 'half' then (array[900,600,450,425,400])[least(5,greatest(1,g.size))] else (array[1800,1000,850,800,750])[least(5,greatest(1,g.size))] end; return new; end $function$
;
CREATE OR REPLACE FUNCTION public.p_restore_child(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_owner(), false) then raise exception 'الاسترجاع لصاحب الحساب بس'; end if;
  update p_children set archived_at = null where id = p_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_restore_guardian(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_owner(), false) then raise exception 'الاسترجاع لصاحب الحساب بس'; end if;
  update p_guardians set archived_at = null where id = p_id;
  update p_children set archived_at = null where guardian_id = p_id;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_set_captain(p_mobile text, p_make boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not coalesce(public.p_am_owner(), false) then raise exception 'لصاحب الحساب بس'; end if;
  if not exists (select 1 from public.p_guardians where mobile = p_mobile and archived_at is null) then raise exception 'مفيش حساب بالرقم ده'; end if;
  if p_make then
    insert into public.p_captains(mobile) select p_mobile where not exists (select 1 from public.p_captains where mobile = p_mobile);
  else
    if exists (select 1 from public.p_captains where mobile = p_mobile and is_owner = true) then raise exception 'صاحب الحساب مش بيرجع ولي أمر'; end if;
    delete from public.p_captains where mobile = p_mobile;
  end if;
end $function$
;
CREATE OR REPLACE FUNCTION public.p_set_captain_pass(p_mobile text, p_pass text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare uid uuid;
begin
  if p_pass is null or length(p_pass) < 8 then
    raise exception 'الباسورد لازم 8 حروف أو أرقام على الأقل';
  end if;
  if not exists (
    select 1 from public.p_captains c
    join public.p_guardians g on g.mobile = c.mobile
    where g.id = auth.uid() and c.is_owner = true
  ) then
    raise exception 'مش مسموح';
  end if;
  if not exists (select 1 from public.p_captains where mobile = p_mobile) then
    raise exception 'الكابتن مش موجود';
  end if;
  select g.id into uid from public.p_guardians g where g.mobile = p_mobile limit 1;
  if uid is null then raise exception 'مفيش حساب بالرقم ده'; end if;
  update auth.users set encrypted_password = crypt(p_pass, gen_salt('bf')) where id = uid;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.p_set_pass(p_mobile text, p_pass text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare uid uuid;
begin
  if p_pass is null or length(p_pass) < 8 then raise exception 'الباسورد لازم 8 حروف أو أرقام على الأقل'; end if;
  if not coalesce(public.p_am_owner(), false) then raise exception 'مش مسموح'; end if;
  select g.id into uid from public.p_guardians g where g.mobile = p_mobile limit 1;
  if uid is null then raise exception 'مفيش حساب بالرقم ده'; end if;
  update auth.users set encrypted_password = crypt(p_pass, gen_salt('bf')) where id = uid;
end $function$
;
CREATE OR REPLACE FUNCTION public.queue_guardian_email()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'net', 'vault'
AS $function$
declare v_secret text;
begin
  insert into public.email_deliveries (notification_id, status) values (new.id, 'queued')
  on conflict (notification_id) do nothing;

  select decrypted_secret into v_secret from vault.decrypted_secrets
  where name = 'guardian_email_webhook_secret' limit 1;

  perform net.http_post(
    url := 'https://jugoibwjcwspcdxplewr.supabase.co/functions/v1/send-guardian-email',
    headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret', coalesce(v_secret,'')),
    body := jsonb_build_object('notification_id', new.id),
    timeout_milliseconds := 15000
  );
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.rebuild_future_sessions(p_booking_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare b public.bookings%rowtype; v_days int2[]; v_times time[]; v_day date; v_count int:=0; v_target int;
        v_kept int; v_scanned int:=0; v_dow int; v_idx int; v_deleted int;
begin
  select * into b from public.bookings where id=p_booking_id;
  if not found then return 0; end if;
  delete from public.sessions s where s.booking_id=b.id and s.session_date >= current_date and s.status='scheduled' and s.attendance is null;
  get diagnostics v_deleted = row_count;
  select count(*) into v_kept from public.sessions where booking_id=b.id;
  v_target := coalesce(b.sessions_total,12) - v_kept;
  v_days := b.days_of_week; v_times := b.slot_times;
  v_day := greatest(coalesce(b.starts_on,current_date), current_date);
  while v_count < v_target and v_scanned < 400 loop
    v_dow := extract(dow from v_day)::int;
    v_idx := array_position(v_days, v_dow::smallint);
    if v_idx is not null then
      insert into public.sessions (booking_id, child_id, session_date, slot_time, status)
      values (b.id, b.child_id, v_day, coalesce(v_times[v_idx], b.slot_time), 'scheduled');
      v_count := v_count+1;
    end if;
    v_day := v_day+1; v_scanned := v_scanned+1;
  end loop;
  perform set_config('app.no_rebuild','1',true);
  update public.bookings set sessions_total = v_kept + v_count,
         ends_on = (select max(session_date) from public.sessions where booking_id=b.id)
   where id = b.id;
  perform set_config('app.no_rebuild','0',true);
  return v_deleted;
end $function$
;
CREATE OR REPLACE FUNCTION public.renew_booking(p_booking_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare b public.bookings%rowtype; v_new uuid;
begin
  select * into b from public.bookings where id=p_booking_id;
  if not found then raise exception 'booking % not found', p_booking_id; end if;
  if not (public.is_captain() or exists (select 1 from public.children c where c.id=b.child_id and c.guardian_id=public.my_guardian_id())) then
    raise exception 'not allowed to renew this booking' using errcode='42501';
  end if;
  if b.status = 'cancelled' then raise exception 'cannot renew a cancelled booking'; end if;
  if b.ends_on is null then raise exception 'booking % has no end date', p_booking_id; end if;
  update public.bookings set status='completed' where id=b.id;
  insert into public.bookings (child_id, program, place, group_name, days_of_week, slot_times, starts_on, price, status, sessions_total)
  values (b.child_id, b.program, b.place, b.group_name, b.days_of_week, b.slot_times, b.ends_on + 1, b.price, 'pending', 12)
  returning id into v_new;
  return v_new;
end $function$
;
CREATE OR REPLACE FUNCTION public.reports_touch_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  new.updated_at := now();
  return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.slot_occupancy()
 RETURNS TABLE(dow integer, slot text, taken integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select b.days_of_week[i] as dow, coalesce(b.slot_times[i], b.slot_time)::text as slot, count(*)::int as taken from public.bookings b, generate_subscripts(b.days_of_week, 1) i where b.status in ('confirmed', 'active', 'pending') group by 1, 2 $function$
;

-- ===== TRIGGERS =====
CREATE TRIGGER p_captains_guard_trg BEFORE INSERT OR DELETE OR UPDATE ON public.p_captains FOR EACH ROW EXECUTE FUNCTION p_captains_guard();
CREATE TRIGGER p_child_guard_trg BEFORE INSERT OR UPDATE ON public.p_children FOR EACH ROW EXECUTE FUNCTION p_child_guard();
CREATE TRIGGER p_child_photo_cleanup AFTER DELETE ON public.p_children FOR EACH ROW EXECUTE FUNCTION p_photos_cleanup('child');
CREATE TRIGGER p_children_guard_trg BEFORE INSERT OR UPDATE ON public.p_children FOR EACH ROW EXECUTE FUNCTION p_children_guard();
CREATE TRIGGER p_guardian_guard_trg BEFORE INSERT ON public.p_guardians FOR EACH ROW EXECUTE FUNCTION p_guardian_guard();
CREATE TRIGGER p_guardian_photo_cleanup AFTER DELETE ON public.p_guardians FOR EACH ROW EXECUTE FUNCTION p_photos_cleanup('captain');
CREATE TRIGGER p_guardians_guard_trg BEFORE DELETE OR UPDATE ON public.p_guardians FOR EACH ROW EXECUTE FUNCTION p_guardians_guard();
CREATE TRIGGER p_req_after_trg AFTER INSERT ON public.p_requests FOR EACH ROW EXECUTE FUNCTION p_req_after();
CREATE TRIGGER p_req_guard_trg BEFORE INSERT OR UPDATE ON public.p_requests FOR EACH ROW EXECUTE FUNCTION p_req_guard();
CREATE TRIGGER p_requests_confirm_trg BEFORE UPDATE ON public.p_requests FOR EACH ROW EXECUTE FUNCTION p_requests_confirm_trg();

-- ===== ROW LEVEL SECURITY =====
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_test_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_captains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_pay_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zz_defs ENABLE ROW LEVEL SECURITY;

-- ===== POLICIES =====
CREATE POLICY p_captains_del ON public.p_captains AS PERMISSIVE FOR DELETE TO authenticated USING (p_am_owner());
CREATE POLICY p_captains_ins ON public.p_captains AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (p_am_owner());
CREATE POLICY p_captains_sel ON public.p_captains AS PERMISSIVE FOR SELECT TO authenticated USING (p_am_owner());
CREATE POLICY p_children_del ON public.p_children AS PERMISSIVE FOR DELETE TO PUBLIC USING (p_am_captain());
CREATE POLICY p_children_ins ON public.p_children AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((guardian_id = auth.uid()));
CREATE POLICY p_children_sel ON public.p_children AS PERMISSIVE FOR SELECT TO authenticated USING (((guardian_id = auth.uid()) OR p_am_captain()));
CREATE POLICY p_children_upd ON public.p_children AS PERMISSIVE FOR UPDATE TO authenticated USING (((guardian_id = auth.uid()) OR p_am_captain())) WITH CHECK (((guardian_id = auth.uid()) OR p_am_captain()));
CREATE POLICY p_groups_all ON public.p_groups AS PERMISSIVE FOR ALL TO authenticated USING (p_am_captain()) WITH CHECK (p_am_captain());
CREATE POLICY p_groups_sel ON public.p_groups AS PERMISSIVE FOR SELECT TO authenticated USING (true);
CREATE POLICY p_guardians_ins ON public.p_guardians AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (((id = auth.uid()) AND (mobile = split_part(substr((auth.jwt() ->> 'email'::text), 2), '@'::text, 1))));
CREATE POLICY p_guardians_sel ON public.p_guardians AS PERMISSIVE FOR SELECT TO authenticated USING (((id = auth.uid()) OR p_am_captain()));
CREATE POLICY p_guardians_upd ON public.p_guardians AS PERMISSIVE FOR UPDATE TO authenticated USING (((id = auth.uid()) OR p_am_captain())) WITH CHECK ((p_am_captain() OR ((id = auth.uid()) AND (mobile = split_part(substr((auth.jwt() ->> 'email'::text), 2), '@'::text, 1)))));
CREATE POLICY p_pay_all ON public.p_pay_methods AS PERMISSIVE FOR ALL TO authenticated USING (p_am_captain()) WITH CHECK (p_am_captain());
CREATE POLICY p_pay_sel ON public.p_pay_methods AS PERMISSIVE FOR SELECT TO authenticated USING (true);
CREATE POLICY p_prices_read ON public.p_prices AS PERMISSIVE FOR SELECT TO PUBLIC USING (true);
CREATE POLICY p_requests_ins ON public.p_requests AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((p_am_captain() OR ((guardian_id = auth.uid()) AND (status = 'sent'::text) AND (EXISTS ( SELECT 1
   FROM p_children c
  WHERE ((c.id = p_requests.child_id) AND (c.guardian_id = auth.uid())))))));
CREATE POLICY p_requests_sel ON public.p_requests AS PERMISSIVE FOR SELECT TO authenticated USING (((guardian_id = auth.uid()) OR p_am_captain()));
CREATE POLICY p_requests_upd ON public.p_requests AS PERMISSIVE FOR UPDATE TO authenticated USING (p_am_captain()) WITH CHECK (p_am_captain());
CREATE POLICY p_sessions_all ON public.p_sessions AS PERMISSIVE FOR ALL TO authenticated USING (p_am_captain()) WITH CHECK (p_am_captain());
CREATE POLICY p_sessions_sel ON public.p_sessions AS PERMISSIVE FOR SELECT TO authenticated USING (p_am_captain());
CREATE POLICY p_tests_all ON public.p_tests AS PERMISSIVE FOR ALL TO authenticated USING (p_am_captain()) WITH CHECK (p_am_captain());
CREATE POLICY p_tests_sel ON public.p_tests AS PERMISSIVE FOR SELECT TO authenticated USING ((p_am_captain() OR (EXISTS ( SELECT 1
   FROM p_children c
  WHERE ((c.id = p_tests.child_id) AND (c.guardian_id = auth.uid()))))));

-- ===== GRANTS (table) =====
GRANT REFERENCES ON public.bookings TO anon;
GRANT TRIGGER ON public.bookings TO anon;
GRANT TRUNCATE ON public.bookings TO anon;
GRANT DELETE ON public.bookings TO authenticated;
GRANT INSERT ON public.bookings TO authenticated;
GRANT REFERENCES ON public.bookings TO authenticated;
GRANT SELECT ON public.bookings TO authenticated;
GRANT TRIGGER ON public.bookings TO authenticated;
GRANT TRUNCATE ON public.bookings TO authenticated;
GRANT UPDATE ON public.bookings TO authenticated;
GRANT DELETE ON public.bookings TO service_role;
GRANT INSERT ON public.bookings TO service_role;
GRANT REFERENCES ON public.bookings TO service_role;
GRANT SELECT ON public.bookings TO service_role;
GRANT TRIGGER ON public.bookings TO service_role;
GRANT TRUNCATE ON public.bookings TO service_role;
GRANT UPDATE ON public.bookings TO service_role;
GRANT REFERENCES ON public.children TO anon;
GRANT TRIGGER ON public.children TO anon;
GRANT TRUNCATE ON public.children TO anon;
GRANT DELETE ON public.children TO authenticated;
GRANT INSERT ON public.children TO authenticated;
GRANT REFERENCES ON public.children TO authenticated;
GRANT SELECT ON public.children TO authenticated;
GRANT TRIGGER ON public.children TO authenticated;
GRANT TRUNCATE ON public.children TO authenticated;
GRANT UPDATE ON public.children TO authenticated;
GRANT DELETE ON public.children TO service_role;
GRANT INSERT ON public.children TO service_role;
GRANT REFERENCES ON public.children TO service_role;
GRANT SELECT ON public.children TO service_role;
GRANT TRIGGER ON public.children TO service_role;
GRANT TRUNCATE ON public.children TO service_role;
GRANT UPDATE ON public.children TO service_role;
GRANT REFERENCES ON public.email_deliveries TO anon;
GRANT TRIGGER ON public.email_deliveries TO anon;
GRANT TRUNCATE ON public.email_deliveries TO anon;
GRANT REFERENCES ON public.email_deliveries TO authenticated;
GRANT TRIGGER ON public.email_deliveries TO authenticated;
GRANT TRUNCATE ON public.email_deliveries TO authenticated;
GRANT DELETE ON public.email_deliveries TO service_role;
GRANT INSERT ON public.email_deliveries TO service_role;
GRANT REFERENCES ON public.email_deliveries TO service_role;
GRANT SELECT ON public.email_deliveries TO service_role;
GRANT TRIGGER ON public.email_deliveries TO service_role;
GRANT TRUNCATE ON public.email_deliveries TO service_role;
GRANT UPDATE ON public.email_deliveries TO service_role;
GRANT REFERENCES ON public.guardian_consents TO anon;
GRANT TRIGGER ON public.guardian_consents TO anon;
GRANT TRUNCATE ON public.guardian_consents TO anon;
GRANT DELETE ON public.guardian_consents TO authenticated;
GRANT INSERT ON public.guardian_consents TO authenticated;
GRANT REFERENCES ON public.guardian_consents TO authenticated;
GRANT SELECT ON public.guardian_consents TO authenticated;
GRANT TRIGGER ON public.guardian_consents TO authenticated;
GRANT TRUNCATE ON public.guardian_consents TO authenticated;
GRANT UPDATE ON public.guardian_consents TO authenticated;
GRANT DELETE ON public.guardian_consents TO service_role;
GRANT INSERT ON public.guardian_consents TO service_role;
GRANT REFERENCES ON public.guardian_consents TO service_role;
GRANT SELECT ON public.guardian_consents TO service_role;
GRANT TRIGGER ON public.guardian_consents TO service_role;
GRANT TRUNCATE ON public.guardian_consents TO service_role;
GRANT UPDATE ON public.guardian_consents TO service_role;
GRANT REFERENCES ON public.guardians TO anon;
GRANT TRIGGER ON public.guardians TO anon;
GRANT TRUNCATE ON public.guardians TO anon;
GRANT DELETE ON public.guardians TO authenticated;
GRANT INSERT ON public.guardians TO authenticated;
GRANT REFERENCES ON public.guardians TO authenticated;
GRANT SELECT ON public.guardians TO authenticated;
GRANT TRIGGER ON public.guardians TO authenticated;
GRANT TRUNCATE ON public.guardians TO authenticated;
GRANT UPDATE ON public.guardians TO authenticated;
GRANT DELETE ON public.guardians TO service_role;
GRANT INSERT ON public.guardians TO service_role;
GRANT REFERENCES ON public.guardians TO service_role;
GRANT SELECT ON public.guardians TO service_role;
GRANT TRIGGER ON public.guardians TO service_role;
GRANT TRUNCATE ON public.guardians TO service_role;
GRANT UPDATE ON public.guardians TO service_role;
GRANT REFERENCES ON public.monthly_test_scores TO anon;
GRANT TRIGGER ON public.monthly_test_scores TO anon;
GRANT TRUNCATE ON public.monthly_test_scores TO anon;
GRANT DELETE ON public.monthly_test_scores TO authenticated;
GRANT INSERT ON public.monthly_test_scores TO authenticated;
GRANT REFERENCES ON public.monthly_test_scores TO authenticated;
GRANT SELECT ON public.monthly_test_scores TO authenticated;
GRANT TRIGGER ON public.monthly_test_scores TO authenticated;
GRANT TRUNCATE ON public.monthly_test_scores TO authenticated;
GRANT UPDATE ON public.monthly_test_scores TO authenticated;
GRANT DELETE ON public.monthly_test_scores TO service_role;
GRANT INSERT ON public.monthly_test_scores TO service_role;
GRANT REFERENCES ON public.monthly_test_scores TO service_role;
GRANT SELECT ON public.monthly_test_scores TO service_role;
GRANT TRIGGER ON public.monthly_test_scores TO service_role;
GRANT TRUNCATE ON public.monthly_test_scores TO service_role;
GRANT UPDATE ON public.monthly_test_scores TO service_role;
GRANT REFERENCES ON public.monthly_tests TO anon;
GRANT TRIGGER ON public.monthly_tests TO anon;
GRANT TRUNCATE ON public.monthly_tests TO anon;
GRANT DELETE ON public.monthly_tests TO authenticated;
GRANT INSERT ON public.monthly_tests TO authenticated;
GRANT REFERENCES ON public.monthly_tests TO authenticated;
GRANT SELECT ON public.monthly_tests TO authenticated;
GRANT TRIGGER ON public.monthly_tests TO authenticated;
GRANT TRUNCATE ON public.monthly_tests TO authenticated;
GRANT UPDATE ON public.monthly_tests TO authenticated;
GRANT DELETE ON public.monthly_tests TO service_role;
GRANT INSERT ON public.monthly_tests TO service_role;
GRANT REFERENCES ON public.monthly_tests TO service_role;
GRANT SELECT ON public.monthly_tests TO service_role;
GRANT TRIGGER ON public.monthly_tests TO service_role;
GRANT TRUNCATE ON public.monthly_tests TO service_role;
GRANT UPDATE ON public.monthly_tests TO service_role;
GRANT REFERENCES ON public.notifications TO anon;
GRANT TRIGGER ON public.notifications TO anon;
GRANT TRUNCATE ON public.notifications TO anon;
GRANT REFERENCES ON public.notifications TO authenticated;
GRANT SELECT ON public.notifications TO authenticated;
GRANT TRIGGER ON public.notifications TO authenticated;
GRANT TRUNCATE ON public.notifications TO authenticated;
GRANT UPDATE ON public.notifications TO authenticated;
GRANT DELETE ON public.notifications TO service_role;
GRANT INSERT ON public.notifications TO service_role;
GRANT REFERENCES ON public.notifications TO service_role;
GRANT SELECT ON public.notifications TO service_role;
GRANT TRIGGER ON public.notifications TO service_role;
GRANT TRUNCATE ON public.notifications TO service_role;
GRANT UPDATE ON public.notifications TO service_role;
GRANT REFERENCES ON public.p_captains TO anon;
GRANT TRIGGER ON public.p_captains TO anon;
GRANT TRUNCATE ON public.p_captains TO anon;
GRANT DELETE ON public.p_captains TO authenticated;
GRANT INSERT ON public.p_captains TO authenticated;
GRANT REFERENCES ON public.p_captains TO authenticated;
GRANT SELECT ON public.p_captains TO authenticated;
GRANT TRIGGER ON public.p_captains TO authenticated;
GRANT TRUNCATE ON public.p_captains TO authenticated;
GRANT UPDATE ON public.p_captains TO authenticated;
GRANT DELETE ON public.p_captains TO service_role;
GRANT INSERT ON public.p_captains TO service_role;
GRANT REFERENCES ON public.p_captains TO service_role;
GRANT SELECT ON public.p_captains TO service_role;
GRANT TRIGGER ON public.p_captains TO service_role;
GRANT TRUNCATE ON public.p_captains TO service_role;
GRANT UPDATE ON public.p_captains TO service_role;
GRANT REFERENCES ON public.p_children TO anon;
GRANT TRIGGER ON public.p_children TO anon;
GRANT TRUNCATE ON public.p_children TO anon;
GRANT DELETE ON public.p_children TO authenticated;
GRANT INSERT ON public.p_children TO authenticated;
GRANT REFERENCES ON public.p_children TO authenticated;
GRANT SELECT ON public.p_children TO authenticated;
GRANT TRIGGER ON public.p_children TO authenticated;
GRANT TRUNCATE ON public.p_children TO authenticated;
GRANT UPDATE ON public.p_children TO authenticated;
GRANT DELETE ON public.p_children TO service_role;
GRANT INSERT ON public.p_children TO service_role;
GRANT REFERENCES ON public.p_children TO service_role;
GRANT SELECT ON public.p_children TO service_role;
GRANT TRIGGER ON public.p_children TO service_role;
GRANT TRUNCATE ON public.p_children TO service_role;
GRANT UPDATE ON public.p_children TO service_role;
GRANT REFERENCES ON public.p_groups TO anon;
GRANT TRIGGER ON public.p_groups TO anon;
GRANT TRUNCATE ON public.p_groups TO anon;
GRANT DELETE ON public.p_groups TO authenticated;
GRANT INSERT ON public.p_groups TO authenticated;
GRANT REFERENCES ON public.p_groups TO authenticated;
GRANT SELECT ON public.p_groups TO authenticated;
GRANT TRIGGER ON public.p_groups TO authenticated;
GRANT TRUNCATE ON public.p_groups TO authenticated;
GRANT UPDATE ON public.p_groups TO authenticated;
GRANT DELETE ON public.p_groups TO service_role;
GRANT INSERT ON public.p_groups TO service_role;
GRANT REFERENCES ON public.p_groups TO service_role;
GRANT SELECT ON public.p_groups TO service_role;
GRANT TRIGGER ON public.p_groups TO service_role;
GRANT TRUNCATE ON public.p_groups TO service_role;
GRANT UPDATE ON public.p_groups TO service_role;
GRANT REFERENCES ON public.p_guardians TO anon;
GRANT TRIGGER ON public.p_guardians TO anon;
GRANT TRUNCATE ON public.p_guardians TO anon;
GRANT DELETE ON public.p_guardians TO authenticated;
GRANT INSERT ON public.p_guardians TO authenticated;
GRANT REFERENCES ON public.p_guardians TO authenticated;
GRANT SELECT ON public.p_guardians TO authenticated;
GRANT TRIGGER ON public.p_guardians TO authenticated;
GRANT TRUNCATE ON public.p_guardians TO authenticated;
GRANT UPDATE ON public.p_guardians TO authenticated;
GRANT DELETE ON public.p_guardians TO service_role;
GRANT INSERT ON public.p_guardians TO service_role;
GRANT REFERENCES ON public.p_guardians TO service_role;
GRANT SELECT ON public.p_guardians TO service_role;
GRANT TRIGGER ON public.p_guardians TO service_role;
GRANT TRUNCATE ON public.p_guardians TO service_role;
GRANT UPDATE ON public.p_guardians TO service_role;
GRANT REFERENCES ON public.p_invites TO anon;
GRANT TRIGGER ON public.p_invites TO anon;
GRANT TRUNCATE ON public.p_invites TO anon;
GRANT DELETE ON public.p_invites TO authenticated;
GRANT INSERT ON public.p_invites TO authenticated;
GRANT REFERENCES ON public.p_invites TO authenticated;
GRANT SELECT ON public.p_invites TO authenticated;
GRANT TRIGGER ON public.p_invites TO authenticated;
GRANT TRUNCATE ON public.p_invites TO authenticated;
GRANT UPDATE ON public.p_invites TO authenticated;
GRANT DELETE ON public.p_invites TO service_role;
GRANT INSERT ON public.p_invites TO service_role;
GRANT REFERENCES ON public.p_invites TO service_role;
GRANT SELECT ON public.p_invites TO service_role;
GRANT TRIGGER ON public.p_invites TO service_role;
GRANT TRUNCATE ON public.p_invites TO service_role;
GRANT UPDATE ON public.p_invites TO service_role;
GRANT REFERENCES ON public.p_pay_methods TO anon;
GRANT TRIGGER ON public.p_pay_methods TO anon;
GRANT TRUNCATE ON public.p_pay_methods TO anon;
GRANT DELETE ON public.p_pay_methods TO authenticated;
GRANT INSERT ON public.p_pay_methods TO authenticated;
GRANT REFERENCES ON public.p_pay_methods TO authenticated;
GRANT SELECT ON public.p_pay_methods TO authenticated;
GRANT TRIGGER ON public.p_pay_methods TO authenticated;
GRANT TRUNCATE ON public.p_pay_methods TO authenticated;
GRANT UPDATE ON public.p_pay_methods TO authenticated;
GRANT DELETE ON public.p_pay_methods TO service_role;
GRANT INSERT ON public.p_pay_methods TO service_role;
GRANT REFERENCES ON public.p_pay_methods TO service_role;
GRANT SELECT ON public.p_pay_methods TO service_role;
GRANT TRIGGER ON public.p_pay_methods TO service_role;
GRANT TRUNCATE ON public.p_pay_methods TO service_role;
GRANT UPDATE ON public.p_pay_methods TO service_role;
GRANT REFERENCES ON public.p_photos TO anon;
GRANT TRIGGER ON public.p_photos TO anon;
GRANT TRUNCATE ON public.p_photos TO anon;
GRANT DELETE ON public.p_photos TO authenticated;
GRANT INSERT ON public.p_photos TO authenticated;
GRANT REFERENCES ON public.p_photos TO authenticated;
GRANT SELECT ON public.p_photos TO authenticated;
GRANT TRIGGER ON public.p_photos TO authenticated;
GRANT TRUNCATE ON public.p_photos TO authenticated;
GRANT UPDATE ON public.p_photos TO authenticated;
GRANT DELETE ON public.p_photos TO service_role;
GRANT INSERT ON public.p_photos TO service_role;
GRANT REFERENCES ON public.p_photos TO service_role;
GRANT SELECT ON public.p_photos TO service_role;
GRANT TRIGGER ON public.p_photos TO service_role;
GRANT TRUNCATE ON public.p_photos TO service_role;
GRANT UPDATE ON public.p_photos TO service_role;
GRANT REFERENCES ON public.p_prices TO anon;
GRANT SELECT ON public.p_prices TO anon;
GRANT TRIGGER ON public.p_prices TO anon;
GRANT TRUNCATE ON public.p_prices TO anon;
GRANT REFERENCES ON public.p_prices TO authenticated;
GRANT SELECT ON public.p_prices TO authenticated;
GRANT TRIGGER ON public.p_prices TO authenticated;
GRANT TRUNCATE ON public.p_prices TO authenticated;
GRANT DELETE ON public.p_prices TO service_role;
GRANT INSERT ON public.p_prices TO service_role;
GRANT REFERENCES ON public.p_prices TO service_role;
GRANT SELECT ON public.p_prices TO service_role;
GRANT TRIGGER ON public.p_prices TO service_role;
GRANT TRUNCATE ON public.p_prices TO service_role;
GRANT UPDATE ON public.p_prices TO service_role;
GRANT REFERENCES ON public.p_requests TO anon;
GRANT TRIGGER ON public.p_requests TO anon;
GRANT TRUNCATE ON public.p_requests TO anon;
GRANT DELETE ON public.p_requests TO authenticated;
GRANT INSERT ON public.p_requests TO authenticated;
GRANT REFERENCES ON public.p_requests TO authenticated;
GRANT SELECT ON public.p_requests TO authenticated;
GRANT TRIGGER ON public.p_requests TO authenticated;
GRANT TRUNCATE ON public.p_requests TO authenticated;
GRANT UPDATE ON public.p_requests TO authenticated;
GRANT DELETE ON public.p_requests TO service_role;
GRANT INSERT ON public.p_requests TO service_role;
GRANT REFERENCES ON public.p_requests TO service_role;
GRANT SELECT ON public.p_requests TO service_role;
GRANT TRIGGER ON public.p_requests TO service_role;
GRANT TRUNCATE ON public.p_requests TO service_role;
GRANT UPDATE ON public.p_requests TO service_role;
GRANT REFERENCES ON public.p_sessions TO anon;
GRANT TRIGGER ON public.p_sessions TO anon;
GRANT TRUNCATE ON public.p_sessions TO anon;
GRANT DELETE ON public.p_sessions TO authenticated;
GRANT INSERT ON public.p_sessions TO authenticated;
GRANT REFERENCES ON public.p_sessions TO authenticated;
GRANT SELECT ON public.p_sessions TO authenticated;
GRANT TRIGGER ON public.p_sessions TO authenticated;
GRANT TRUNCATE ON public.p_sessions TO authenticated;
GRANT UPDATE ON public.p_sessions TO authenticated;
GRANT DELETE ON public.p_sessions TO service_role;
GRANT INSERT ON public.p_sessions TO service_role;
GRANT REFERENCES ON public.p_sessions TO service_role;
GRANT SELECT ON public.p_sessions TO service_role;
GRANT TRIGGER ON public.p_sessions TO service_role;
GRANT TRUNCATE ON public.p_sessions TO service_role;
GRANT UPDATE ON public.p_sessions TO service_role;
GRANT REFERENCES ON public.p_tests TO anon;
GRANT TRIGGER ON public.p_tests TO anon;
GRANT TRUNCATE ON public.p_tests TO anon;
GRANT DELETE ON public.p_tests TO authenticated;
GRANT INSERT ON public.p_tests TO authenticated;
GRANT REFERENCES ON public.p_tests TO authenticated;
GRANT SELECT ON public.p_tests TO authenticated;
GRANT TRIGGER ON public.p_tests TO authenticated;
GRANT TRUNCATE ON public.p_tests TO authenticated;
GRANT UPDATE ON public.p_tests TO authenticated;
GRANT DELETE ON public.p_tests TO service_role;
GRANT INSERT ON public.p_tests TO service_role;
GRANT REFERENCES ON public.p_tests TO service_role;
GRANT SELECT ON public.p_tests TO service_role;
GRANT TRIGGER ON public.p_tests TO service_role;
GRANT TRUNCATE ON public.p_tests TO service_role;
GRANT UPDATE ON public.p_tests TO service_role;
GRANT REFERENCES ON public.post_reactions TO anon;
GRANT TRIGGER ON public.post_reactions TO anon;
GRANT TRUNCATE ON public.post_reactions TO anon;
GRANT DELETE ON public.post_reactions TO authenticated;
GRANT INSERT ON public.post_reactions TO authenticated;
GRANT REFERENCES ON public.post_reactions TO authenticated;
GRANT SELECT ON public.post_reactions TO authenticated;
GRANT TRIGGER ON public.post_reactions TO authenticated;
GRANT TRUNCATE ON public.post_reactions TO authenticated;
GRANT UPDATE ON public.post_reactions TO authenticated;
GRANT DELETE ON public.post_reactions TO service_role;
GRANT INSERT ON public.post_reactions TO service_role;
GRANT REFERENCES ON public.post_reactions TO service_role;
GRANT SELECT ON public.post_reactions TO service_role;
GRANT TRIGGER ON public.post_reactions TO service_role;
GRANT TRUNCATE ON public.post_reactions TO service_role;
GRANT UPDATE ON public.post_reactions TO service_role;
GRANT REFERENCES ON public.posts TO anon;
GRANT TRIGGER ON public.posts TO anon;
GRANT TRUNCATE ON public.posts TO anon;
GRANT DELETE ON public.posts TO authenticated;
GRANT INSERT ON public.posts TO authenticated;
GRANT REFERENCES ON public.posts TO authenticated;
GRANT SELECT ON public.posts TO authenticated;
GRANT TRIGGER ON public.posts TO authenticated;
GRANT TRUNCATE ON public.posts TO authenticated;
GRANT UPDATE ON public.posts TO authenticated;
GRANT DELETE ON public.posts TO service_role;
GRANT INSERT ON public.posts TO service_role;
GRANT REFERENCES ON public.posts TO service_role;
GRANT SELECT ON public.posts TO service_role;
GRANT TRIGGER ON public.posts TO service_role;
GRANT TRUNCATE ON public.posts TO service_role;
GRANT UPDATE ON public.posts TO service_role;
GRANT REFERENCES ON public.profiles TO anon;
GRANT TRIGGER ON public.profiles TO anon;
GRANT TRUNCATE ON public.profiles TO anon;
GRANT DELETE ON public.profiles TO authenticated;
GRANT INSERT ON public.profiles TO authenticated;
GRANT REFERENCES ON public.profiles TO authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT TRIGGER ON public.profiles TO authenticated;
GRANT TRUNCATE ON public.profiles TO authenticated;
GRANT UPDATE ON public.profiles TO authenticated;
GRANT DELETE ON public.profiles TO service_role;
GRANT INSERT ON public.profiles TO service_role;
GRANT REFERENCES ON public.profiles TO service_role;
GRANT SELECT ON public.profiles TO service_role;
GRANT TRIGGER ON public.profiles TO service_role;
GRANT TRUNCATE ON public.profiles TO service_role;
GRANT UPDATE ON public.profiles TO service_role;
GRANT REFERENCES ON public.reports TO anon;
GRANT TRIGGER ON public.reports TO anon;
GRANT TRUNCATE ON public.reports TO anon;
GRANT DELETE ON public.reports TO authenticated;
GRANT INSERT ON public.reports TO authenticated;
GRANT REFERENCES ON public.reports TO authenticated;
GRANT SELECT ON public.reports TO authenticated;
GRANT TRIGGER ON public.reports TO authenticated;
GRANT TRUNCATE ON public.reports TO authenticated;
GRANT UPDATE ON public.reports TO authenticated;
GRANT DELETE ON public.reports TO service_role;
GRANT INSERT ON public.reports TO service_role;
GRANT REFERENCES ON public.reports TO service_role;
GRANT SELECT ON public.reports TO service_role;
GRANT TRIGGER ON public.reports TO service_role;
GRANT TRUNCATE ON public.reports TO service_role;
GRANT UPDATE ON public.reports TO service_role;
GRANT REFERENCES ON public.schedule_requests TO anon;
GRANT TRIGGER ON public.schedule_requests TO anon;
GRANT TRUNCATE ON public.schedule_requests TO anon;
GRANT DELETE ON public.schedule_requests TO authenticated;
GRANT INSERT ON public.schedule_requests TO authenticated;
GRANT REFERENCES ON public.schedule_requests TO authenticated;
GRANT SELECT ON public.schedule_requests TO authenticated;
GRANT TRIGGER ON public.schedule_requests TO authenticated;
GRANT TRUNCATE ON public.schedule_requests TO authenticated;
GRANT UPDATE ON public.schedule_requests TO authenticated;
GRANT DELETE ON public.schedule_requests TO service_role;
GRANT INSERT ON public.schedule_requests TO service_role;
GRANT REFERENCES ON public.schedule_requests TO service_role;
GRANT SELECT ON public.schedule_requests TO service_role;
GRANT TRIGGER ON public.schedule_requests TO service_role;
GRANT TRUNCATE ON public.schedule_requests TO service_role;
GRANT UPDATE ON public.schedule_requests TO service_role;
GRANT REFERENCES ON public.sessions TO anon;
GRANT TRIGGER ON public.sessions TO anon;
GRANT TRUNCATE ON public.sessions TO anon;
GRANT DELETE ON public.sessions TO authenticated;
GRANT INSERT ON public.sessions TO authenticated;
GRANT REFERENCES ON public.sessions TO authenticated;
GRANT SELECT ON public.sessions TO authenticated;
GRANT TRIGGER ON public.sessions TO authenticated;
GRANT TRUNCATE ON public.sessions TO authenticated;
GRANT UPDATE ON public.sessions TO authenticated;
GRANT DELETE ON public.sessions TO service_role;
GRANT INSERT ON public.sessions TO service_role;
GRANT REFERENCES ON public.sessions TO service_role;
GRANT SELECT ON public.sessions TO service_role;
GRANT TRIGGER ON public.sessions TO service_role;
GRANT TRUNCATE ON public.sessions TO service_role;
GRANT UPDATE ON public.sessions TO service_role;
GRANT REFERENCES ON public.skill_groups TO anon;
GRANT SELECT ON public.skill_groups TO anon;
GRANT TRIGGER ON public.skill_groups TO anon;
GRANT TRUNCATE ON public.skill_groups TO anon;
GRANT DELETE ON public.skill_groups TO authenticated;
GRANT INSERT ON public.skill_groups TO authenticated;
GRANT REFERENCES ON public.skill_groups TO authenticated;
GRANT SELECT ON public.skill_groups TO authenticated;
GRANT TRIGGER ON public.skill_groups TO authenticated;
GRANT TRUNCATE ON public.skill_groups TO authenticated;
GRANT UPDATE ON public.skill_groups TO authenticated;
GRANT DELETE ON public.skill_groups TO service_role;
GRANT INSERT ON public.skill_groups TO service_role;
GRANT REFERENCES ON public.skill_groups TO service_role;
GRANT SELECT ON public.skill_groups TO service_role;
GRANT TRIGGER ON public.skill_groups TO service_role;
GRANT TRUNCATE ON public.skill_groups TO service_role;
GRANT UPDATE ON public.skill_groups TO service_role;
GRANT REFERENCES ON public.skills TO anon;
GRANT SELECT ON public.skills TO anon;
GRANT TRIGGER ON public.skills TO anon;
GRANT TRUNCATE ON public.skills TO anon;
GRANT DELETE ON public.skills TO authenticated;
GRANT INSERT ON public.skills TO authenticated;
GRANT REFERENCES ON public.skills TO authenticated;
GRANT SELECT ON public.skills TO authenticated;
GRANT TRIGGER ON public.skills TO authenticated;
GRANT TRUNCATE ON public.skills TO authenticated;
GRANT UPDATE ON public.skills TO authenticated;
GRANT DELETE ON public.skills TO service_role;
GRANT INSERT ON public.skills TO service_role;
GRANT REFERENCES ON public.skills TO service_role;
GRANT SELECT ON public.skills TO service_role;
GRANT TRIGGER ON public.skills TO service_role;
GRANT TRUNCATE ON public.skills TO service_role;
GRANT UPDATE ON public.skills TO service_role;
GRANT REFERENCES ON public.zz_defs TO anon;
GRANT TRIGGER ON public.zz_defs TO anon;
GRANT TRUNCATE ON public.zz_defs TO anon;
GRANT DELETE ON public.zz_defs TO authenticated;
GRANT INSERT ON public.zz_defs TO authenticated;
GRANT REFERENCES ON public.zz_defs TO authenticated;
GRANT SELECT ON public.zz_defs TO authenticated;
GRANT TRIGGER ON public.zz_defs TO authenticated;
GRANT TRUNCATE ON public.zz_defs TO authenticated;
GRANT UPDATE ON public.zz_defs TO authenticated;
GRANT DELETE ON public.zz_defs TO service_role;
GRANT INSERT ON public.zz_defs TO service_role;
GRANT REFERENCES ON public.zz_defs TO service_role;
GRANT SELECT ON public.zz_defs TO service_role;
GRANT TRIGGER ON public.zz_defs TO service_role;
GRANT TRUNCATE ON public.zz_defs TO service_role;
GRANT UPDATE ON public.zz_defs TO service_role;
