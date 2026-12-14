# Brief for an AI coding tool — Swim Academy LAB copy

You are working on a **sandbox copy** of a children's swimming-academy site. Nothing here is production.

- Live copy: **https://osama-swim-lab.surge.sh**
- Database: a **separate** Supabase project from the real site (`https://gyytvvdpcjpwmamlwxru.supabase.co`).
- Stack: plain HTML + vanilla JavaScript, no build step, no framework, no bundler. `app.js` is the parent (guardian) app, `captain.js` is the captain panel, `style.css` holds all styling. Supabase REST and Auth are called with `fetch` directly.
- Read first, in this order: `README.md` → `schema.sql` → the first 150 lines of `app.js` (auth + API helpers) → the screen router at the bottom of `app.js`.

## How to change it safely

1. Edit the files directly; there is nothing to compile. Keep the code style that is already there (Arabic UI strings, small helper functions, one screen per function).
2. Test in a browser against the lab URL. Sample logins are in `README.md` (two throwaway guardians). A captain sample account exists; its login is held by the site owner and is not in this repo.
3. Publish with `npx surge . osama-swim-lab.surge.sh` using the owner's Surge account. Surge replaces the whole directory, so always publish a complete copy of the site.
4. Database changes go through SQL against the lab project only. `schema.sql` documents the current state: 28 tables, 22 policies, 72 functions, 10 triggers, RLS on every table.

## Hard rules

- **Never** touch `osama-simple-academy.surge.sh`, `osama-swim-academy.surge.sh`, or their databases. This copy only.
- **Never** put a `service_role` key or any secret in any file. The `sb_publishable_...` key in `app.js` is public by design; RLS does the real protection.
- **Never** delete data (children, guardians, bookings, sessions) without the academy owner's explicit approval.
- **Never** put real families' names or phone numbers in this copy. Sample data only.

---

# بريف لأداة AI — نسخة اللاب من موقع أكاديمية السباحة

انت شغال على **نسخة تجريبية (sandbox)** من موقع أكاديمية سباحة للأطفال. مفيش حاجة هنا production.

- الموقع: **https://osama-swim-lab.surge.sh**
- قاعدة البيانات: مشروع Supabase **منفصل** عن الموقع الحقيقي (`https://gyytvvdpcjpwmamlwxru.supabase.co`).
- التقنية: HTML + JavaScript عادي، مفيش build step ولا framework. `app.js` تطبيق ولي الأمر، `captain.js` لوحة الكابتن، `style.css` كل التنسيقات، والاتصال بـ Supabase REST/Auth بـ `fetch` مباشرة.
- اقرأ بالترتيب: `README.md` ← `schema.sql` ← أول ١٥٠ سطر من `app.js` (الدوال المساعدة للدخول والـ API) ← الراوتر في آخر `app.js`.

## إزاي تعدّل بأمان

1. عدّل في الملفات مباشرة، مفيش حاجة تتكومبايل. حافظ على نفس الأسلوب الموجود (نصوص عربي، دوال صغيرة، شاشة لكل دالة).
2. جرّب في المتصفح على رابط اللاب. بيانات الدخول في `README.md` (ولي أمرين تجريبيين). حساب الكابتن التجريبي موجود وبيانات دخوله مع صاحب الموقع، مش في الريبو.
3. انشر بـ `npx surge . osama-swim-lab.surge.sh` بحساب صاحب الموقع. Surge بيستبدل المجلد كله، فانشر نسخة كاملة من الموقع دايمًا.
4. أي تغيير في القاعدة بـ SQL على مشروع اللاب بس. `schema.sql` بيوصف الحالة الحالية: ٢٨ جدول، ٢٢ سياسة، ٧٢ دالة، ١٠ تريجرز، و RLS على كل الجداول.

## قواعد صارمة

- **ممنوع** تلمس `osama-simple-academy.surge.sh` أو `osama-swim-academy.surge.sh` أو قواعد بياناتهم. النسخة دي بس.
- **ممنوع** تحط `service_role` أو أي secret في أي ملف. مفتاح `sb_publishable_...` في `app.js` عام بطبيعته، والحماية من RLS.
- **ممنوع** تمسح بيانات (أطفال، أولياء أمور، حجوزات، حصص) من غير موافقة صريحة من صاحب الأكاديمية.
- **ممنوع** تحط أسماء أو أرقام عائلات حقيقية في النسخة دي. بيانات تجريبية بس.
