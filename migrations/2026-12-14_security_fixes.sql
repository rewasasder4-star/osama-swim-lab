-- ============================================================================
-- إصلاحات أمان — Osama Swim Lab فقط
-- التاريخ: 2026-12-14
--
-- تحذير: طبّق هذا الملف على مشروع Supabase الخاص باللاب فقط
-- (المرجع الظاهر في رابط لوحة التحكم يجب أن يطابق مشروع اللاب:
--  gyytvvdpcjpwmamlwxru)
-- ممنوع تطبيقه على مشروع الموقع الحقيقي.
--
-- قبل التطبيق:
--   1) انشر تعديلات العميل (site/app.js و site/captain.js) أولًا،
--      لأن هذا الملف يسحب قراءة عمود seed_names ويكسر أي select=*
--      على p_groups في عميل قديم.
--   2) خذ نسخة احتياطية من قاعدة بيانات اللاب.
--   3) غيّر كلمات سر الحسابات التجريبية المنشورة سابقًا في README
--      (هذا الملف يلغي أكواد الدعوة غير المستخدمة، لكنه لا يغيّر
--      كلمات السر).
-- الملف مصمم ليُطبق مرة واحدة داخل معاملة واحدة؛ لو فشل أي جزء
-- تتراجع المعاملة كلها ولا يتغير شيء.
-- ============================================================================

begin;

-- فحص سلامة: نتأكد أننا على قاعدة فيها جداول اللاب المتوقعة
do $$
begin
  if to_regclass('public.p_guardians') is null
     or to_regclass('public.p_invites') is null
     or to_regclass('public.p_captains') is null then
    raise exception 'جداول اللاب غير موجودة — تأكد أنك على مشروع اللاب الصحيح';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 1) دالة توحيد صيغة رقم الموبايل المصري
--    تقبل الأرقام العربية ومقدمات 0020 / +20 وترجع 01xxxxxxxxx أو null
-- ----------------------------------------------------------------------------
create or replace function public.p_norm_mobile(p text)
returns text
language sql
immutable
set search_path to 'public'
as $$
  select case
    when d ~ '^01[0125][0-9]{8}$' then d
    when d ~ '^002001[0125][0-9]{8}$' then substr(d, 5)
    when d ~ '^201[0125][0-9]{8}$' then '0' || substr(d, 3)
    else null
  end
  from (
    select regexp_replace(
             translate(coalesce(p, ''),
                       '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹',
                       '01234567890123456789'),
             '[^0-9]', '', 'g') as d
  ) s;
$$;

-- تدقيق صيغ أرقام الموبايل القائمة: لو فيه صفوف غير موحدة الصيغة
-- نتوقف قبل أي تغيير، لأن المقارنات الجديدة تعتمد على الصيغة الموحدة
do $$
declare n int;
begin
  select count(*) into n from (
    select mobile from public.p_guardians
     where mobile is distinct from public.p_norm_mobile(mobile)
    union all
    select mobile from public.p_captains
     where mobile is distinct from public.p_norm_mobile(mobile)
  ) bad;
  if n > 0 then
    raise exception 'فيه % صف رقم موبايله بصيغة غير موحدة في p_guardians/p_captains — وحّد الصيغة يدويًا الأول ثم أعد التطبيق', n;
  end if;
end $$;

-- إلغاء كل أكواد الدعوة غير المستخدمة القائمة:
-- أكواد سبق نشرها في README العام تعتبر مكشوفة، وأي كود آخر غير مستخدم
-- يمكن للمالك إعادة إنشائه من اللوحة عند الحاجة
update public.p_invites
   set cancelled_at = now()
 where used_at is null
   and cancelled_at is null;

-- منع أكواد دعوة مكررة باختلاف حالة الأحرف فقط
create unique index if not exists p_invites_code_upper_uniq
  on public.p_invites (upper(code));

-- ----------------------------------------------------------------------------
-- 2) استبدال كود الدعوة: ربط الرقم بحساب Auth + قفل الكود قبل الفحص
--    - الرقم يُشتق من إيميل الحساب (m<mobile>@...) ولا يُقبل من العميل
--    - رقم كابتن مُجهّز مسبقًا لا يمكن التسجيل به كولي أمر (منع انتحال كابتن)
--    - صف الكود يُقفل أولًا ثم تُفحص حالته (منع الصرف المزدوج المتزامن)
-- ----------------------------------------------------------------------------
create or replace function public.p_redeem_invite(p_code text, p_name text, p_mobile text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  inv public.p_invites;
  v_email text;
  v_mobile text;
begin
  if auth.uid() is null then raise exception 'مش مسجل'; end if;

  if btrim(coalesce(p_name, '')) = '' then
    raise exception 'اكتب اسمك';
  end if;

  -- الرقم الحقيقي من إيميل حساب Auth، مش من العميل
  v_email := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_mobile := public.p_norm_mobile(
    (regexp_match(v_email, '^m([0-9]+)@'))[1]
  );
  if v_mobile is null then
    raise exception 'حساب الدخول مش مربوط برقم موبايل صحيح — كلّم الكابتن';
  end if;

  -- لو العميل بعت رقم، لازم يطابق رقم الحساب
  if btrim(coalesce(p_mobile, '')) <> ''
     and public.p_norm_mobile(p_mobile) is distinct from v_mobile then
    raise exception 'رقم الموبايل مش مطابق لرقم الحساب اللي سجلت بيه';
  end if;

  -- رقم كابتن لا يُسجَّل به كولي أمر
  if exists (select 1 from public.p_captains c where c.mobile = v_mobile) then
    raise exception 'الرقم ده رقم كابتن — سجّل دخول من لوحة الكابتن أو كلّم صاحب الأكاديمية';
  end if;

  if exists (select 1 from public.p_guardians g where g.id = auth.uid()) then
    raise exception 'فيه حساب بالفعل';
  end if;
  if exists (select 1 from public.p_guardians g where g.mobile = v_mobile) then
    raise exception 'الرقم ده مسجل بالفعل — سجّل دخول بدل إنشاء حساب جديد';
  end if;

  -- قفل صف الكود أولًا، ثم فحص حالته داخل نفس المعاملة
  select * into inv
    from public.p_invites i
   where upper(i.code) = upper(btrim(coalesce(p_code, '')))
   for update;
  if not found then
    if btrim(coalesce(p_code, '')) = '' then
      raise exception 'اكتب كود الدعوة اللي الكابتن بعتهولك';
    end if;
    raise exception 'الكود مش صح — راجع الكود مع الكابتن';
  end if;
  if inv.cancelled_at is not null then raise exception 'الكود ده ملغي — كلّم الكابتن'; end if;
  if inv.used_at is not null then raise exception 'الكود ده اتستخدم خلاص — كلّم الكابتن'; end if;
  if inv.expires_at < now() then raise exception 'الكود ده انتهت صلاحيته — كلّم الكابتن'; end if;

  perform set_config('p.invite_ok', '1', true);
  insert into public.p_guardians(id, name, mobile)
  values (auth.uid(), btrim(p_name), v_mobile);

  update public.p_invites
     set used_by = auth.uid(),
         used_at = now(),
         used_name = btrim(p_name),
         used_mobile = v_mobile
   where id = inv.id;
end $function$;

-- ----------------------------------------------------------------------------
-- 3) إنشاء كابتن: للمالك فقط + الرقم مطابق لإيميل الحساب
--    (كان أي كابتن يقدر، وبلا مطابقة إيميل، والتريجر أصلًا يشترط المالك)
-- ----------------------------------------------------------------------------
create or replace function public.p_captain_new(p_id uuid, p_name text, p_mobile text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_mobile text;
  v_email text;
  v_email_mobile text;
begin
  if not coalesce(public.p_am_owner(), false) then raise exception 'مش مسموح — صاحب الأكاديمية بس'; end if;
  if p_id is null or btrim(coalesce(p_name, '')) = '' then raise exception 'بيانات ناقصة'; end if;

  v_mobile := public.p_norm_mobile(p_mobile);
  if v_mobile is null then raise exception 'رقم موبايل مش صحيح'; end if;

  select lower(coalesce(u.email, '')) into v_email from auth.users u where u.id = p_id;
  if v_email is null then raise exception 'حساب الدخول مش موجود'; end if;
  v_email_mobile := public.p_norm_mobile((regexp_match(v_email, '^m([0-9]+)@'))[1]);
  if v_email_mobile is distinct from v_mobile then
    raise exception 'رقم الموبايل مش مطابق لرقم حساب الدخول';
  end if;

  if exists (select 1 from public.p_guardians g where g.id = p_id) then
    raise exception 'فيه حساب بالفعل';
  end if;
  if exists (select 1 from public.p_guardians g where g.mobile = v_mobile) then
    raise exception 'الرقم ده مسجل لحساب تاني';
  end if;

  perform set_config('p.invite_ok', '1', true);
  insert into public.p_guardians(id, name, mobile) values (p_id, btrim(p_name), v_mobile);
  insert into public.p_captains(mobile) values (v_mobile) on conflict (mobile) do nothing;
end $function$;

-- حذف حساب Auth غير مكتمل: للمالك فقط (كان أي كابتن)
create or replace function public.p_captain_abort(p_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if not coalesce(public.p_am_owner(), false) then raise exception 'مش مسموح — صاحب الأكاديمية بس'; end if;
  if exists (select 1 from public.p_guardians g where g.id = p_id) then
    raise exception 'الحساب مكتمل';
  end if;
  delete from auth.users where id = p_id;
end $function$;

-- ----------------------------------------------------------------------------
-- 4) توليد أكواد الدعوة بعشوائية آمنة (من gen_random_uuid)
-- ----------------------------------------------------------------------------
create or replace function public.p_invite_new(p_note text default null, p_days integer default 14)
returns public.p_invites
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  alph constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; -- 32 رمزًا بلا رموز ملتبسة
  v_code text;
  v_row public.p_invites;
  v_try int := 0;
  v_bytes bytea;
  i int;
begin
  if not coalesce(public.p_am_captain(), false) then raise exception 'مش مسموح'; end if;
  loop
    v_try := v_try + 1;
    if v_try > 60 then raise exception 'معرفناش نولّد كود جديد — جرّب تاني'; end if;
    v_bytes := uuid_send(gen_random_uuid());
    v_code := '';
    for i in 0..5 loop
      v_code := v_code || substr(alph, 1 + (get_byte(v_bytes, i) % 32), 1);
    end loop;
    exit when not exists (select 1 from public.p_invites where code = v_code);
  end loop;

  insert into public.p_invites(code, note, created_by, expires_at)
  values (
    v_code,
    nullif(btrim(coalesce(p_note, '')), ''),
    (select g.name from public.p_guardians g where g.id = auth.uid()),
    now() + make_interval(days => greatest(1, least(90, coalesce(p_days, 14))))
  )
  returning * into v_row;
  return v_row;
end $function$;

-- ----------------------------------------------------------------------------
-- 5) حماية أعمدة الإدارة في p_guardians و p_children
-- ----------------------------------------------------------------------------
create or replace function public.p_guardians_guard()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  -- حماية حسابات الكباتن القائمة (كما كانت)
  if exists (select 1 from public.p_captains c where c.mobile = old.mobile) then
    if not (coalesce(public.p_am_owner(), false) or old.id = auth.uid()) then
      raise exception 'حساب كابتن — صاحب الحساب بس اللي يعدّل فيه';
    end if;
  end if;

  if tg_op = 'UPDATE' then
    -- رقم الموبايل هو هوية الدخول: لا يتغير من الواجهة إطلاقًا
    if new.mobile is distinct from old.mobile then
      raise exception 'رقم الموبايل مش بيتغيّر من هنا — كلّم صاحب الأكاديمية';
    end if;
    if new.id is distinct from old.id or new.created_at is distinct from old.created_at then
      raise exception 'مش مسموح';
    end if;
    -- الأرشفة والاسترجاع للكابتن فقط، مش لولي الأمر نفسه
    if new.archived_at is distinct from old.archived_at
       and not coalesce(public.p_am_captain(), false) then
      raise exception 'مش مسموح';
    end if;
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end $function$;

create or replace function public.p_children_guard()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if coalesce(public.p_am_captain(), false) then return new; end if;

  if tg_op = 'INSERT' then
    new.group_id := null;
    new.sub_total := 12;
    new.archived_at := null;
    new.cycle_started_at := null;
    new.created_at := now();
    if new.status is null or new.status not in ('none', 'pending') then
      new.status := 'none';
    end if;
    return new;
  end if;

  -- UPDATE من ولي أمر
  if new.group_id is distinct from old.group_id
     or new.sub_total is distinct from old.sub_total
     or new.guardian_id is distinct from old.guardian_id
     or new.archived_at is distinct from old.archived_at
     or new.cycle_started_at is distinct from old.cycle_started_at
     or new.created_at is distinct from old.created_at then
    raise exception 'captain_only' using errcode = '42501';
  end if;

  if new.status is distinct from old.status then
    -- مسموح: بدء طلب حجز (none -> pending) أو إلغاء طلب معلّق عبر
    -- p_cancel_request الذي يضبط p.allow_child داخل معاملته.
    -- نقل طفل نشط إلى pending ممنوع (كان يفتح باب حجز مكرر)
    if new.status = 'pending' and old.status = 'none' then
      null;
    elsif new.status = 'none' and old.status = 'pending'
          and coalesce(current_setting('p.allow_child', true), '') = '1' then
      null;
    else
      raise exception 'captain_only' using errcode = '42501';
    end if;
  end if;

  return new;
end $function$;

-- ----------------------------------------------------------------------------
-- 6) تغيير كلمة السر يلغي الجلسات القائمة + إزالة pg_temp من search_path
-- ----------------------------------------------------------------------------
create or replace function public.p_set_pass(p_mobile text, p_pass text)
returns void
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
declare uid uuid;
begin
  if p_pass is null or length(p_pass) < 8 then
    raise exception 'الباسورد لازم 8 حروف أو أرقام على الأقل';
  end if;
  if not coalesce(public.p_am_owner(), false) then raise exception 'مش مسموح'; end if;
  select g.id into uid from public.p_guardians g
   where g.mobile = public.p_norm_mobile(p_mobile) limit 1;
  if uid is null then raise exception 'مفيش حساب بالرقم ده'; end if;
  update auth.users
     set encrypted_password = crypt(p_pass, gen_salt('bf'))
   where id = uid;
  -- إلغاء كل الجلسات القائمة حتى لا تظل جلسة قديمة صالحة
  delete from auth.sessions where user_id = uid;
end $function$;

create or replace function public.p_set_captain_pass(p_mobile text, p_pass text)
returns void
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
declare uid uuid; v_mobile text;
begin
  if p_pass is null or length(p_pass) < 8 then
    raise exception 'الباسورد لازم 8 حروف أو أرقام على الأقل';
  end if;
  if not coalesce(public.p_am_owner(), false) then raise exception 'مش مسموح'; end if;
  v_mobile := public.p_norm_mobile(p_mobile);
  if not exists (select 1 from public.p_captains where mobile = v_mobile) then
    raise exception 'الكابتن مش موجود';
  end if;
  select g.id into uid from public.p_guardians g where g.mobile = v_mobile limit 1;
  if uid is null then raise exception 'مفيش حساب بالرقم ده'; end if;
  update auth.users
     set encrypted_password = crypt(p_pass, gen_salt('bf'))
   where id = uid;
  delete from auth.sessions where user_id = uid;
end $function$;

-- ضبط search_path لدالة المالك القديمة
alter function public.is_owner() set search_path to 'public';

-- ----------------------------------------------------------------------------
-- 7) طرق الدفع المخفية لا تظهر لأولياء الأمور
--    (الكابتن يراها عبر سياسة p_pay_all كما هي)
-- ----------------------------------------------------------------------------
drop policy if exists p_pay_sel on public.p_pay_methods;
create policy p_pay_sel
  on public.p_pay_methods
  for select
  to authenticated
  using (hidden = false);

-- ----------------------------------------------------------------------------
-- 8) أسماء أطفال المجموعات (seed_names) للكابتن فقط
--    - سحب قراءة العمود من authenticated عمومًا
--    - الكابتن يقرأها عبر RPC تتحقق من دوره
--    ملحوظة: يتطلب تحديث العميلين (app.js / captain.js) لطلب أعمدة صريحة
--    بدل select=* على p_groups، وإلا ستفشل قراءة المجموعات.
-- ----------------------------------------------------------------------------
create or replace function public.p_group_seeds()
returns table(group_id integer, seed_names text[])
language plpgsql
stable
security definer
set search_path to 'public'
as $function$
begin
  if not coalesce(public.p_am_captain(), false) then
    raise exception 'مش مسموح';
  end if;
  return query select g.id, g.seed_names from public.p_groups g order by g.id;
end $function$;

revoke select on public.p_groups from authenticated;
grant select (id, size, days, hour, created_at) on public.p_groups to authenticated;

-- ----------------------------------------------------------------------------
-- 9) سحب الصلاحيات الخطيرة من كل الجداول
--    TRUNCATE لا يخضع لـRLS، وTRIGGER/REFERENCES لا لزوم لهما للعميل
-- ----------------------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select tablename from pg_tables where schemaname = 'public'
  loop
    execute format(
      'revoke truncate, trigger, references on public.%I from public, anon, authenticated',
      r.tablename
    );
  end loop;
end $$;

alter default privileges in schema public
  revoke truncate, trigger, references on tables from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 10) صلاحيات تنفيذ الدوال: لا تنفيذ للمجهول إلا فحص كود الدعوة
--     - سحب EXECUTE من PUBLIC وanon عن كل دوال public
--     - منحها لـauthenticated (الدوال نفسها تتحقق من الدور)
--     - دوال داخلية خطيرة: لا تنفيذ مباشر لأي عميل
--       (p_del_* تُستدعى فقط من p_erase_* للمالك، ودوال توليد الحصص
--        القديمة تُستدعى من التريجرات إن وُجدت)
-- ----------------------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and not exists (
         select 1 from pg_depend d
          where d.objid = p.oid and d.deptype = 'e'
       )
  loop
    execute format('revoke execute on function %s from public, anon', r.sig);
    execute format('grant execute on function %s to authenticated', r.sig);
  end loop;
end $$;

revoke execute on function public.p_del_child(uuid) from authenticated;
revoke execute on function public.p_del_guardian(uuid) from authenticated;
revoke execute on function public.generate_sessions_for_booking(uuid) from authenticated;
revoke execute on function public.rebuild_future_sessions(uuid) from authenticated;

-- فحص كود الدعوة قبل إنشاء الحساب يحتاج anon (التسجيل)
grant execute on function public.p_invite_state(text) to anon;

alter default privileges in schema public
  revoke execute on functions from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 11) الحذف المباشر من الجداول: الأطفال والمجموعات للمالك فقط
--     (سحب EXECUTE عن p_del_* وحده لا يكفي، لأن سياسة حذف الأطفال
--      كانت تسمح لأي كابتن بالحذف المباشر عبر PostgREST، وحذف مجموعة
--      يمسح حصصها بالتسلسل)
-- ----------------------------------------------------------------------------
drop policy if exists p_children_del on public.p_children;
create policy p_children_del
  on public.p_children
  for delete
  to authenticated
  using (public.p_am_owner());

drop policy if exists p_groups_del_owner on public.p_groups;
create policy p_groups_del_owner
  on public.p_groups
  as restrictive
  for delete
  to authenticated
  using (public.p_am_owner());

-- ----------------------------------------------------------------------------
-- 12) ترقية/تنزيل كابتن برقم موحد الصيغة
-- ----------------------------------------------------------------------------
create or replace function public.p_set_captain(p_mobile text, p_make boolean)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_mobile text;
begin
  if not coalesce(public.p_am_owner(), false) then raise exception 'مش مسموح — صاحب الأكاديمية بس'; end if;
  v_mobile := public.p_norm_mobile(p_mobile);
  if v_mobile is null then raise exception 'رقم موبايل مش صحيح'; end if;

  if p_make then
    if not exists (
      select 1 from public.p_guardians g
       where g.mobile = v_mobile and g.archived_at is null
    ) then
      raise exception 'مفيش حساب ولي أمر شغال بالرقم ده';
    end if;
    insert into public.p_captains(mobile) values (v_mobile)
    on conflict (mobile) do nothing;
  else
    if exists (select 1 from public.p_captains c where c.mobile = v_mobile and c.is_owner) then
      raise exception 'حساب صاحب الأكاديمية مش بيتنزّل';
    end if;
    delete from public.p_captains where mobile = v_mobile;
  end if;
end $function$;

-- الدالة أُنشئت بعد حلقة صلاحيات التنفيذ، فاضبط صلاحياتها صراحة
revoke execute on function public.p_set_captain(text, boolean) from public, anon;
grant execute on function public.p_set_captain(text, boolean) to authenticated;

-- ----------------------------------------------------------------------------
-- 13) صلاحيات التسلسلات: لا عبث بـsetval من العميل، ولا وصول للمجهول
--     (USAGE تظل لـauthenticated لأن إنشاء مجموعة يحتاج nextval)
-- ----------------------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select sequence_name from information_schema.sequences
     where sequence_schema = 'public'
  loop
    execute format('revoke update on sequence public.%I from public, anon, authenticated', r.sequence_name);
    execute format('revoke usage, select on sequence public.%I from public, anon', r.sequence_name);
  end loop;
end $$;

commit;

-- ============================================================================
-- تحقق بعد التطبيق (اختياري — شغّلها منفصلة وراجع النتائج):
--
-- 1) لا صلاحيات خطيرة متبقية:
--    select table_name, grantee, privilege_type
--      from information_schema.role_table_grants
--     where table_schema = 'public'
--       and privilege_type in ('TRUNCATE','TRIGGER','REFERENCES')
--       and grantee in ('anon','authenticated','PUBLIC');
--    (المفروض: صفر صفوف)
--
-- 2) سياسة طرق الدفع:
--    select policyname, qual from pg_policies
--     where tablename = 'p_pay_methods';
--    (p_pay_sel لازم تكون hidden = false)
--
-- 3) قراءة seed_names ممنوعة على authenticated:
--    select has_column_privilege('authenticated','public.p_groups','seed_names','select');
--    (المفروض: false)
--
-- 4) دوال الحذف الداخلي غير قابلة للتنفيذ من العميل:
--    select has_function_privilege('authenticated','public.p_del_child(uuid)','execute');
--    (المفروض: false)
-- ============================================================================
