/* لوحة الكابتن — صفحة مستقلة تمامًا عن موقع أولياء الأمور */
const SB = 'https://gyytvvdpcjpwmamlwxru.supabase.co';
const KEY = 'sb_publishable_r52_e6UkiCUW9hv87NTY4w_tvG6OEXJ';
const SKEY = 'osama_captain_session_v1';

const DAYS = [['sat','السبت'],['sun','الأحد'],['mon','الاتنين'],['tue','التلات'],['wed','الأربع'],['thu','الخميس']];
const HL = {14:'٢ م',15:'٣ م',16:'٤ م',17:'٥ م',18:'٦ م'};
const NUM = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const ar = n => String(n).split('').map(c => /[0-9]/.test(c) ? NUM[+c] : c).join('');
const unar = s => String(s).replace(/[٠-٩]/g, d => String(NUM.indexOf(d)));
const cnt = (n, one, two, many) => n === 1 ? one : n === 2 ? two : many;
const PRICE = {1:1800,2:1000,3:850,4:800,5:750};
const PRICE_HALF = {1:900,2:600,3:450,4:425,5:400};
const planOf = k => (Number(k && k.sub_total) === 6 ? 'half' : 'full');
const planSessions = pl => (pl === 'half' ? 6 : 12);
const priceOf = (size, pl) => {
  const p = S.prices && S.prices[size];
  if (p) return pl === 'half' ? p.half : p.full;
  return pl === 'half' ? PRICE_HALF[size] : PRICE[size];
};
async function loadPrices() {
  try {
    const rows = await api('/rest/v1/p_prices?select=size,full_price,half_price', {});
    if (rows && rows.length) {
      const m = {};
      rows.forEach(r => { m[r.size] = { full: r.full_price, half: r.half_price }; });
      S.prices = m;
    }
  } catch (e) {}
}
const planWord = pl => (pl === 'half' ? 'نص اشتراك' : 'اشتراك كامل');
const SNAME = {1:'برايفت ١ — فرد واحد',2:'برايفت ٢ — فردين',3:'مجموعة ٣ أفراد',4:'مجموعة ٤ أفراد',5:'مجموعة ٥ أفراد'};
const SDESC = {1:'طفلك لوحده في الحصة',2:'طفلين في الحصة',3:'٣ أطفال في الحصة',4:'٤ أطفال في الحصة',5:'٥ أطفال في الحصة'};
const PAY_LABEL = {instapay:'إنستاباي', fawry:'فوري', etisalat:'اتصالات كاش', vodafone:'فودافون كاش', cash:'كاش'};

const PAY_ROWS = [
  { k:'cash', label:'كاش', desc:'بيتسلم في أول حصة', ic:'<div class="ic"><svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg></div>' },
  { k:'vodafone', label:'فودافون كاش', desc:'تحويل من محفظة فودافون كاش', img:'logos/vodafone-icon.png' },
  { k:'etisalat', label:'اتصالات كاش', desc:'تحويل من محفظة اتصالات', img:'logos/etisalat-icon.png' },
  { k:'instapay', label:'إنستاباي', desc:'تحويل على إنستاباي', img:'logos/instapay-icon.png' },
  { k:'fawry', label:'فوري', desc:'تحويل من أي منفذ فوري', img:'logos/fawry-icon.png' }
];
function payNums(kind) {
  const row = (S.payMethods || []).find(x => x.kind === kind);
  return row && Array.isArray(row.numbers) ? row.numbers.filter(Boolean) : [];
}

const SKILLS = ['البابلز','ستار فرونت','ستار باك','الطفو سوبر مان','باك سوبر مان','ضربات الرجلين','وقوف في المية','كاتشات','النفس','حرة كاملة ٢٥م','الظهر كاملة ٢٥م','الصدر كاملة ٢٥م','الفراشة كاملة ٢٥م','الدوران','الغطس','الوقوف على اليدين','الزحف المائي','الطفو على الظهر','التنفس تحت الماء','الوثب من البلوك'];
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const ICON = { back:'<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>' };
const ICON_EYE = '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/></svg>';
const ICON_EYE_OFF = '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 6.5 12 6.5c1.5 0 2.9.4 4.1 1M21.5 12S18 17.5 12 17.5c-1.5 0-2.9-.4-4.1-1"/><path d="M4 20L20 4"/><circle cx="12" cy="12" r="2.6"/></svg>';

const S = { route:{ n:'clogin', p:{} }, stack:[], session:null, me:null, captain:false,
  groups:[], children:[], childrenAll:[], requests:[], sessions:[], tests:[], captains:[], guardians:[], guardiansAll:[], payMethods:[], editNums:[], capsOk:false, menu:false, updatedAt:0, form:{}, msg:'', delGuardX:null, delKidX:null, promoAsk:null, payLog:null, payLogErr:null, invites:null, invForm:null, invErr:null, invDone:null };

function headers(auth, prefer) {
  const h = { 'apikey': KEY, 'Content-Type': 'application/json' };
  if (auth) h['Authorization'] = 'Bearer ' + auth;
  if (prefer) h['Prefer'] = prefer;
  return h;
}
async function api(path, opts) {
  opts = opts || {};
  const res = await fetch(SB + path, {
    method: opts.method || 'GET',
    headers: headers(opts.auth, opts.prefer),
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const txt = await res.text();
  let data = null;
  try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
  if (!res.ok) throw new Error((data && (data.message || data.msg || data.error_description)) || ('HTTP ' + res.status));
  return data;
}
function arErr(m) {
  const s = String(m || '');
  if (/Invalid login credentials/i.test(s)) return 'الرقم أو الباسورد غلط';
  if (/Failed to fetch|NetworkError|Load failed/i.test(s)) return 'في مشكلة في الاتصال، جرّب تاني';
  if (/already registered|User already registered|p_guardians_mobile|duplicate key|23505/i.test(s)) return 'الرقم ده متسجل قبل كده';
  if (/Password should be|password.*(weak|least|characters)/i.test(s)) return 'الباسورد ٨ حروف أو أرقام على الأقل';
  if (/permission denied|42501|row-level security/i.test(s)) return 'مش مسموح بالعملية دي';
  if (/[\u0600-\u06FF]/.test(s)) return s;
  return 'حصل خطأ، جرّب تاني';
}
function token() { return S.session ? S.session.access_token : null; }
async function signin(mobile, pass) {
  // نفس منطق موقع ولي الأمر: الكابتن ممكن يكون حسابه على الدومين القديم أو الجديد
  const dkey = 'swim-dom-' + mobile;
  const order = [];
  const known = localStorage.getItem(dkey);
  if (known) order.push(known);
  for (const d of ['@swim.local', '@osama-swim-academy.surge.sh']) if (order.indexOf(d) < 0) order.push(d);
  let last = null;
  for (const d of order) {
    try {
      const r = await api('/auth/v1/token?grant_type=password', { method:'POST', body:{ email:'m' + mobile + d, password: pass } });
      S.session = r; localStorage.setItem(SKEY, JSON.stringify(r));
      localStorage.setItem(dkey, d);
      return;
    } catch (e) {
      last = e;
      if (!/Invalid login credentials/i.test(String((e && e.message) || ''))) throw e;
    }
  }
  throw last;
}
async function restore() {
  try {
    const raw = localStorage.getItem(SKEY);
    if (!raw) return false;
    S.session = JSON.parse(raw);
    if (S.session.expires_at && S.session.expires_at * 1000 < Date.now()) {
      const r = await api('/auth/v1/token?grant_type=refresh_token', { method:'POST', body:{ refresh_token: S.session.refresh_token } });
      S.session = r; localStorage.setItem(SKEY, JSON.stringify(r));
    }
    return true;
  } catch (e) { return false; }
}
function logout() { S.session = null; S.me = null; S.captain = false; localStorage.removeItem(SKEY); }

async function loadMe() {
  const uid = S.session.user.id;
  const g = await api('/rest/v1/p_guardians?select=*&id=eq.' + uid, { auth: token() });
  S.me = g && g[0] ? g[0] : null;
  const cap = await api('/rest/v1/rpc/p_am_captain', { method:'POST', auth: token(), body:{} }).catch(() => false);
  S.captain = cap === true;
}
async function refresh() {
  if (!S.session) { S.groups = []; S.children = []; S.requests = []; return; }
  await loadPrices();
  const t = token();
  const [groups, children, requests, sessions, tests, captains, guardRows, payRows, seedRows] = await Promise.all([
    api('/rest/v1/p_groups?select=id,size,days,hour,created_at&order=id', { auth: t }),
    api('/rest/v1/p_children?select=*&order=created_at', { auth: t }),
    api('/rest/v1/p_requests?select=*&order=created_at.desc', { auth: t }),
    api('/rest/v1/p_sessions?select=*', { auth: t }),
    api('/rest/v1/p_tests?select=*', { auth: t }),
    api('/rest/v1/p_captains?select=mobile,is_owner&order=mobile', { auth: t }).catch(() => []),
    api('/rest/v1/p_guardians?select=id,name,mobile,archived_at', { auth: t }).catch(() => []),
    api('/rest/v1/p_pay_methods?select=*', { auth: t }).catch(() => []),
    api('/rest/v1/rpc/p_group_seeds', { method:'POST', auth: t, body:{} }).catch(() => [])
  ]);
  S.captains = captains || [];
  S.guardiansAll = guardRows || [];
  S.payMethods = payRows || [];
  const mine = S.me ? S.captains.find(c => c.mobile === S.me.mobile) : null;
  S.capsOk = !!(mine && mine.is_owner === true);
  S.groups = groups || [];
  (seedRows || []).forEach(r => { const g = S.groups.find(x => String(x.id) === String(r.group_id)); if (g) g.seed_names = r.seed_names || []; });
  S.childrenAll = children || [];
  S.children = S.childrenAll.filter(k => !k.archived_at);
  S.guardians = S.guardiansAll.filter(g => !g.archived_at);
  S.requests = (requests || []).filter(r => !r.child_id || S.children.some(k => String(k.id) === String(r.child_id)));
  S.sessions = sessions || []; S.tests = tests || [];
  S.updatedAt = Date.now();
}

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const byId = (arr, id) => arr.find(x => String(x.id) === String(id));
function groupDaysText(g) { return (g.days || []).map(d => (DAYS.find(x => x[0] === d) || ['', d])[1]).join(' و'); }
function occupancy(g) { return (g.seed_names || []).length + S.children.filter(c => String(c.group_id) === String(g.id) && c.status === 'active').length; }
function initials(name) { const p = String(name).trim().split(/\s+/); return p.length > 1 ? p[0][0] + ' ' + p[1][0] : p[0].slice(0,2); }
function toast(msg) { S.msg = msg; render(); setTimeout(() => { S.msg = ''; render(); }, 2600); }

const V = {};

function capNav(title, sub, noBack) {
  return `<div class="navbar">${noBack ? '' : `<a class="iconbtn" data-act="back">${ICON.back}</a>`}<div><h1>${title}</h1><div class="sub">${sub || ''}</div></div></div>`;
}
const pending = () => S.requests.filter(r => r.status === 'sent');
const toCollect = () => S.requests.filter(r => r.status === 'approved');

V.clogin = () => {
  const f = S.form;
  return `<div class="screen night"><div class="navbar"><div><h1>لوحة الكابتن</h1><div class="sub">الدخول للكابتن بس</div></div></div>
    <div class="pad loginwrap">
      <h1>حساب الكابتن</h1><p>اكتب رقمك والباسورد.</p>
      <div class="field"><label>رقم الموبايل</label><input class="input" inputmode="tel" data-f="mobile" value="${esc(f.mobile||'')}" /></div>
      <div class="field"><label>الباسورد</label><div class="passwrap"><input class="input" type="password" data-f="pass" value="${esc(f.pass||'')}" /><button type="button" class="eye" data-act="toggle-pass" aria-label="إظهار الباسورد">${ICON_EYE}</button></div></div>
      ${f.err ? `<div class="err">${esc(f.err)}</div>` : ''}
      <button class="btn aqua wide" style="margin-top:10px" data-act="do-login">دخول</button>
    </div></div>`;
};

const SECTIONS = [
  ['cchildren','الأطفال','كل الأطفال المسجلين'],
  ['cparents','أولياء الأمور','حسابات أولياء الأمور'],
  ['cschedule','المواعيد','جدول الأسبوع والحصص'],
  ['creq','الحجوزات','طلبات الحجز'],
  ['cpay','تأكيد المدفوعات','الفلوس اللي وصلت'],
  ['catt','الحضور','حضور كل حصة'],
  ['cpaym','طرق الدفع','الأرقام اللي بتحوّل عليها'],
  ['cprices','الأسعار','سعر الاشتراك لكل حجم'],
  ['ctests','الاختبارات الشهرية','درجات المهارات']
];

const MENU_ICON = '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const ICON_HOME = '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>';
const ICON_USER = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.4"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/></svg>';

function timeAr(ts) {
  if (!ts) return '';
  const d = new Date(ts), m = d.getMinutes();
  let h = d.getHours(); const suf = h < 12 ? 'ص' : 'م';
  h = h % 12; if (h === 0) h = 12;
  return ar(h) + ':' + ar(String(m).padStart(2, '0')) + ' ' + suf;
}

const BNAV = cur => `<div class="bnav">
  <a class="bi ${cur === 'cdash' ? 'on' : ''}" data-go="cdash">${ICON_HOME}<span>نظرة عامة</span></a>
  <a class="bi ${cur === 'cme' ? 'on' : ''}" data-go="cme">${ICON_USER}<span>صفحتي</span></a>
  <a class="bi ${cur === 'menu' ? 'on' : ''}" data-act="menu">${MENU_ICON}<span>المزيد</span></a>
</div>`;

const PHOTO_CACHE = {};
async function loadPhoto(kind, id) {
  const key = kind + ':' + id;
  if (PHOTO_CACHE[key] !== undefined) return;
  PHOTO_CACHE[key] = null;
  try {
    const r = await api('/rest/v1/rpc/p_photo_get', { method:'POST', auth: token(), body:{ p_kind: kind, p_id: id } });
    if (r && r[0] && r[0].data) { PHOTO_CACHE[key] = 'data:' + (r[0].mime || 'image/jpeg') + ';base64,' + r[0].data; render(); }
  } catch (e) {}
}
function avatar(kind, id, initialsText, size) {
  const key = kind + ':' + id;
  const src = PHOTO_CACHE[key];
  if (src === undefined) loadPhoto(kind, id);
  const st = size ? `width:${size}px;height:${size}px;` : '';
  if (src) return `<img class="ph" src="${src}" alt="" draggable="false" data-act="view-photo" data-kind="${esc(kind)}" data-id="${esc(id)}" style="${st}cursor:zoom-in;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none">`;
  return `<div class="av" style="${st}">${esc(initialsText || '')}</div>`;
}

/* الووترمارك مرفوض نهائيًا من صاحب الأكاديمية — متضيفوش على صور الأطفال. */
function pickPhoto(kind, id, label) {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    cropOverlay(f, async (data) => {
      try {
        await savePhoto(kind, id, data);
        PHOTO_CACHE[kind + ':' + id] = 'data:image/jpeg;base64,' + data;
        toast('اتحفظت الصورة');
      } catch (e) { toast(arErr(e && e.message)); }
      render();
    });
  };
  inp.click();
}

/* ===== عارض الصور + القص ===== */
function closeOverlay() { const o = document.getElementById('ovl'); if (o) o.remove(); }
function openViewer(kind, id) {
  const src = PHOTO_CACHE[kind + ':' + id];
  if (!src) return;
  closeOverlay();
  const d = document.createElement('div');
  d.id = 'ovl';
  d.style.cssText = 'position:fixed;inset:0;z-index:200;background:rgba(4,32,46,.95);display:flex;align-items:center;justify-content:center;padding:14px;';
  d.innerHTML = '<div style="position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:16px;color:#fff;font:800 13px Tajawal,sans-serif"><span>الصورة</span><span style="padding:7px 13px;border-radius:10px;background:rgba(255,255,255,.16)">إغلاق</span></div>'
    + '<img src="' + src + '" alt="" draggable="false" style="max-width:100%;max-height:80vh;border-radius:14px;pointer-events:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;object-fit:contain">';
  d.addEventListener('click', closeOverlay);
  document.body.appendChild(d);
}
function cropOverlay(file, cb) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    closeOverlay();
    const F = Math.max(180, Math.min(window.innerWidth - 72, 300));
    const cover = Math.max(F / img.width, F / img.height);
    let zoom = 1, dx = 0, dy = 0;
    const d = document.createElement('div');
    d.id = 'ovl';
    d.style.cssText = 'position:fixed;inset:0;z-index:200;background:#04202E;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:Tajawal,sans-serif;color:#fff;padding:18px;';
    d.innerHTML = '<div style="font-size:13.5px;font-weight:800">ظبّط الصورة جوه المربع</div>'
      + '<div id="cropframe" style="position:relative;width:' + F + 'px;height:' + F + 'px;overflow:hidden;border-radius:16px;background:#0A3550;touch-action:none;cursor:move">'
      + '<img id="cropimg" src="' + url + '" alt="" draggable="false" style="position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;-webkit-user-select:none;user-select:none">'
      + '<div style="position:absolute;inset:0;border:2px solid rgba(47,208,200,.85);border-radius:16px;pointer-events:none"></div></div>'
      + '<input id="cropzoom" type="range" min="100" max="300" value="100" style="width:' + F + 'px;accent-color:#2FD0C8">'
      + '<div style="display:flex;gap:10px;width:' + F + 'px"><button id="cropok" style="flex:1;padding:13px;border:0;border-radius:12px;background:#0F8E8C;color:#fff;font:800 13px Tajawal,sans-serif">استخدم الصورة</button>'
      + '<button id="cropno" style="flex:1;padding:13px;border:1px solid rgba(255,255,255,.28);border-radius:12px;background:transparent;color:#fff;font:800 13px Tajawal,sans-serif">إلغاء</button></div>';
    document.body.appendChild(d);
    const im = d.querySelector('#cropimg'), fr = d.querySelector('#cropframe');
    const draw = () => {
      const s = cover * zoom, dw = img.width * s, dh = img.height * s;
      const mx = Math.max(0, (dw - F) / 2), my = Math.max(0, (dh - F) / 2);
      dx = Math.min(mx, Math.max(-mx, dx)); dy = Math.min(my, Math.max(-my, dy));
      im.style.width = dw + 'px'; im.style.height = dh + 'px';
      im.style.left = ((F - dw) / 2 + dx) + 'px'; im.style.top = ((F - dh) / 2 + dy) + 'px';
    };
    draw();
    let px = 0, py = 0, drag = false;
    fr.addEventListener('pointerdown', e => { drag = true; px = e.clientX; py = e.clientY; try { fr.setPointerCapture(e.pointerId); } catch (x) {} });
    fr.addEventListener('pointermove', e => { if (!drag) return; dx += e.clientX - px; dy += e.clientY - py; px = e.clientX; py = e.clientY; draw(); });
    fr.addEventListener('pointerup', () => { drag = false; });
    fr.addEventListener('pointercancel', () => { drag = false; });
    d.querySelector('#cropzoom').addEventListener('input', e => { zoom = Number(e.target.value) / 100; draw(); });
    d.querySelector('#cropno').addEventListener('click', () => { URL.revokeObjectURL(url); closeOverlay(); });
    d.querySelector('#cropok').addEventListener('click', () => {
      const s = cover * zoom, dw = img.width * s, dh = img.height * s;
      const left = (F - dw) / 2 + dx, top = (F - dh) / 2 + dy;
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
      cv.getContext('2d').drawImage(img, -left / s, -top / s, F / s, F / s, 0, 0, 512, 512);
      const data = cv.toDataURL('image/jpeg', 0.72).split(',')[1];
      URL.revokeObjectURL(url); closeOverlay();
      cb(data);
    });
  };
  img.src = url;
}
function savePhoto(kind, id, data) {
  return api('/rest/v1/rpc/p_photo_set', { method:'POST', auth: token(), body:{ p_kind: kind, p_id: id, p_data: data, p_mime: 'image/jpeg' } });
}

document.addEventListener('contextmenu', e => { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
const MENU_SHEET = () => S.menu ? `<div class="sheetwrap" data-act="menu-close"><div class="sheet" data-stop="1">
  <div class="hd"><b>الأقسام</b><span class="x" data-act="menu-close">تم</span></div>
  ${SECTIONS.map(([n,t]) => `<a class="mrow" data-go="${n}"><b>${t}</b><span class="ch">‹</span></a>`).join('')}
  <a class="mrow" data-go="cgroups"><b>المجموعات</b><span class="ch">‹</span></a>
  <a class="mrow" data-go="cinvites"><b>أكواد الدعوة</b><span class="ch">‹</span></a>
  ${S.capsOk ? `<a class="mrow" data-go="ccaps"><b>الكباتن</b><span class="ch">‹</span></a>` : ''}
  ${S.capsOk ? `<a class="mrow" data-go="carchive"><b>الأرشيف</b><span class="ch">‹</span></a>` : ''}
  ${S.capsOk ? `<a class="mrow" data-go="cpaylog"><b>عمليات الدفع</b><span class="ch">‹</span></a>` : ''}
  <a class="btn line wide" style="margin-top:6px" data-act="logout">تسجيل الخروج</a>
</div></div>` : '';

function attStats() {
  let present = 0, marked = 0;
  const d0 = new Date();
  const todayIso = d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0') + '-' + String(d0.getDate()).padStart(2, '0');
  (S.sessions || []).forEach(s => {
    if (String(s.date || '').slice(0, 10) > todayIso) return;
    Object.values(s.att || {}).forEach(v => {
      if (v === 'present' || v === 'absent' || v === 'excused') marked++;
      if (v === 'present') present++;
    });
  });
  return { present, marked };
}

V.cdash = () => {
  const kids = S.children.length;
  const { present, marked } = attStats();
  const pct = marked ? Math.round(present * 100 / marked) : 0;
  return `<div class="screen night">${capNav('لوحة الكابتن','كل حاجة من مكان واحد', true)}
    <div class="pad" style="padding-top:14px;padding-bottom:100px">
      <div class="capcard">
        <span class="tag">حساب كابتن</span>
        <b>لوحة الكابتن</b>
        <p>التسجيلات والحصص ونتائج الاختبارات بتتحفظ في قاعدة بيانات الأكاديمية، وأي جهاز يدخل بحساب الكابتن بيشوفها.</p>
      </div>
      <div class="updrow"><span>آخر تحديث ${timeAr(S.updatedAt)}</span><span class="btn line small" data-act="refresh">تحديث</span></div>
      <div class="secttl">ملخص</div>
      <div class="stats">
        <div class="stat" data-go="cchildren"><b>${ar(kids)}</b><span>إجمالي الأطفال</span></div>
        <div class="stat" data-go="creq"><b>${ar(S.requests.length)}</b><span>إجمالي الحجوزات</span></div>
        <div class="stat" data-go="creq"><b>${ar(pending().length)}</b><span>طلبات مستنية</span></div>
        <div class="stat" data-go="catt"><b>${ar(S.sessions.length)}</b><span>حصص متسجلة</span></div>
      </div>
      <div class="card" style="margin-top:12px">
        <div class="row"><span>نسبة الحضور</span><b>${marked ? ar(pct) + '٪' : '–'}</b></div>
        <div class="tiny muted">${ar(present)} حضور من ${cnt(marked, 'حصة واحدة', 'حصتين', ar(marked) + ' حصص')} اتسجل حضورها</div>
      </div>
    </div>
    ${BNAV('cdash')}
    ${MENU_SHEET()}
  </div>`;
};

V.cme = () => {
  const me = S.me || {};
  return `<div class="screen night">${capNav('صفحتي','حساب الكابتن')}
    <div class="pad" style="padding-top:14px;padding-bottom:100px">
      <div class="capcard" style="text-align:center">
        ${avatar('captain', me.id, (me.name || 'ك').trim().charAt(0), 84)}
        <button class="btn line small" style="margin-top:8px" data-act="set-my-photo">${PHOTO_CACHE['captain:' + me.id] ? 'غيّر صورتي' : 'حط صورة ليا'}</button>
        <b style="font-size:16px">${esc(me.name || 'كابتن')}</b>
        <span class="tag">حساب كابتن</span>
      </div>
      <div class="card" style="margin-top:12px">
        <div class="row"><span>الاسم</span><b>${esc(me.name || '')}</b></div>
        <div class="row"><span>الموبايل</span><b>${esc(me.mobile || '')}</b></div>
        <div class="row"><span>نوع الحساب</span><b>كابتن</b></div>
      </div>
      <a class="btn line wide" style="margin-top:12px" data-act="logout">تسجيل الخروج</a>
    </div>
    ${BNAV('cme')}
    ${MENU_SHEET()}
  </div>`;
};

function fmtDay(ts) { try { const d = new Date(ts); return ar(d.getDate()) + ' ' + MONTHS[d.getMonth()]; } catch (e) { return ''; } }
function fmtDate(d) { const p = String(d || '').split('-'); return p.length === 3 ? ar(Number(p[2])) + ' ' + (MONTHS[Number(p[1]) - 1] || '') : String(d || ''); }
const DAYIDX = {sat:6,sun:0,mon:1,tue:2,wed:3,thu:4};
function isoDate(d) { const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function dayKeyOf(d) { return Object.keys(DAYIDX).find(k => DAYIDX[k] === d.getDay()); }
function nextDateFor(g) {
  const now = new Date();
  for (let i = 0; i < 8; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    const key = dayKeyOf(d);
    if (key && (g.days || []).indexOf(key) >= 0) { if (i === 0 && now.getHours() >= g.hour) continue; return d; }
  }
  return now;
}
function monthDatesFor(g) {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth();
  const last = new Date(y, m + 1, 0).getDate(), out = [];
  for (let day = now.getDate(); day <= last; day++) {
    const d = new Date(y, m, day), key = dayKeyOf(d);
    if (key && (g.days || []).indexOf(key) >= 0) out.push(isoDate(d));
  }
  return out;
}

function kidStatus(k) {
  if (k.status === 'active') { const g = byId(S.groups, k.group_id); return g ? 'مجموعة ' + ar(g.id) + ' · ' + groupDaysText(g) + ' · ' + HL[g.hour] : 'مشترك'; }
  if (k.status === 'pending') return 'طلب الحجز عند الكابتن';
  return 'لسه ما حجزش';
}

V.cchildren = () => `<div class="screen night">${capNav('الأطفال', cnt(S.children.length, 'طفل واحد', 'طفلين', ar(S.children.length) + ' أطفال'))}
  <div class="pad" style="padding-top:14px">
    ${S.children.map(k => `<a class="row" data-act="cchild" data-id="${k.id}" style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;margin-bottom:8px;border-radius:12px;background:#0A2A3A"><span style="display:block"><b style="display:block;font-size:13.5px">${esc(k.name)}</b><i style="font-style:normal;font-size:11px;color:#9FB9BD">${kidStatus(k)}</i></span><b style="font-size:11px;color:#2FD0C8">افتح</b></a>`).join('') || `<div class="card empty"><b>مفيش أطفال</b><span>لسه محدش سجّل</span></div>`}
  </div></div>`;

V.cparents = () => {
  const list = S.guardians || [];
  return `<div class="screen night">${capNav('أولياء الأمور', cnt(list.length, 'حساب واحد', 'حسابين', ar(list.length) + ' حسابات'))}
  <div class="pad" style="padding-top:14px">
    ${list.map(g => {
      const kids = S.children.filter(c => String(c.guardian_id) === String(g.id));
      return `<a class="row" data-act="cparent" data-id="${g.id}" style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;margin-bottom:8px;border-radius:12px;background:#0A2A3A"><span style="display:block"><b style="display:block;font-size:13.5px">${esc(g.name)}</b><i style="font-style:normal;font-size:11px;color:#9FB9BD">${esc(g.mobile)} · ${ar(kids.length)} أطفال</i></span><b style="font-size:11px;color:#2FD0C8">افتح</b></a>`;
    }).join('') || `<div class="card empty"><b>مفيش حسابات</b><span>لسه محدش سجّل</span></div>`}
  </div></div>`;
};

V.cparent = () => {
  const g = (S.guardians || []).find(x => String(x.id) === String(S.route.p.id));
  if (!g) return V.cparents();
  const kids = S.children.filter(c => String(c.guardian_id) === String(g.id));
  const isCap = (S.captains || []).some(c => c.mobile === g.mobile);
  return `<div class="screen night">${capNav(esc(g.name), esc(g.mobile))}
  <div class="pad" style="padding-top:12px;display:flex;align-items:center;gap:12px">${avatar('captain', g.id, initials(g.name), 64)}<div><div style="font-size:12px;color:#9FB9BD">صورة ولي الأمر</div><button class="btn line small" style="margin-top:6px" data-act="cap-set-guardian-photo" data-id="${g.id}">${PHOTO_CACHE['captain:' + g.id] ? 'غيّر صورة ولي الأمر' : 'حط صورة لولي الأمر'}</button></div></div>
  <div class="pad" style="padding-top:14px">
    <div class="card"><div class="card-t"><h2>أطفاله</h2><span class="tiny muted">${ar(kids.length)}</span></div>
      ${kids.map(k => `<a class="row" data-act="cchild" data-id="${k.id}"><span>${esc(k.name)}</span><b>${kidStatus(k)}</b></a>`).join('') || `<div class="tiny muted">مفيش أطفال</div>`}
    </div>
    <div class="card" style="margin-top:11px"><div class="card-t"><h2>طلباته</h2></div>
      ${S.requests.filter(r => String(r.guardian_id) === String(g.id)).map(r => `<div class="row"><span>${ar(r.amount)} ج.م · ${PAY_LABEL[r.method] || r.method}</span><b>${r.status === 'sent' ? 'مستني الموافقة' : r.status === 'approved' ? 'مستني الدفع' : r.status === 'paid' ? 'تم الدفع' : 'مرفوض'}</b></div>`).join('') || `<div class="tiny muted">مفيش طلبات</div>`}
    </div>
    ${S.capsOk ? `<a class="btn line wide" style="margin-top:12px" data-act="passopen" data-mob="${esc(g.mobile)}" data-name="${esc(g.name)}">تغيير الباسورد</a>` : ''}
    ${S.capsOk ? (S.promoAsk && S.promoAsk.mob === g.mobile ? `<div class="card" style="margin-top:9px;border:1px solid #2FD0C8">
      <div style="font-size:12.5px;color:#BFE9E6;margin-bottom:10px">${S.promoAsk.make ? 'لو خليت ' + esc(g.name) + ' كابتن، هيشوف بيانات كل العائلات ولوحة الكابتن، وصفحته كولي أمر هتفضل زي ما هي بأطفاله.' : 'لو حذفت ' + esc(g.name) + ' من الكباتن، هيرجع ولي أمر بس. حسابه وأطفاله هيفضلوا زي ما هم.'}</div>
      <div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-act="promo-no">لأ</button><button class="btn danger" style="flex:1" data-act="promo-yes" data-mob="${esc(g.mobile)}" data-make="${S.promoAsk.make ? 1 : 0}">أيوه</button></div></div>`
    : (isCap ? `<a class="btn line wide" style="margin-top:9px" data-act="demote" data-mob="${esc(g.mobile)}">احذفه من الكباتن</a>` : `<a class="btn line wide" style="margin-top:9px" data-act="promote" data-mob="${esc(g.mobile)}">خليه كابتن</a>`)) : ''}
    ${S.delGuard === g.id ? `<div class="card" style="margin-top:11px;border:1px solid #C08A2E">
      <div style="font-size:12.5px;color:#FFD9A0;margin-bottom:10px">هيتحذف ${esc(g.name)} و${ar(kids.length)} أطفاله من كل القوايم والشاشات، وكل بياناتهم (الاشتراك والحصص والحضور ونتايج الاختبارات) تفضل محفوظة. تقدر ترجّعه من الأرشيف وقت ما تحب.</div>
      <div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-act="gdel-no">لأ</button><button class="btn danger" style="flex:1" data-act="gdel-yes" data-id="${g.id}">أيوه أرشفه</button></div></div>`
    : `<a class="btn line wide" style="margin-top:12px;color:#FFD9A0" data-act="gdel" data-id="${g.id}">أرشفة الحساب</a>`}
    ${S.capsOk ? (S.delGuardX === g.id ? `<div class="card" style="margin-top:11px;border:1px solid #B4402F">
      <div style="font-size:12.5px;color:#F2B8B5;margin-bottom:10px">مسح نهائي لـ${esc(g.name)} و${ar(kids.length)} أطفاله: الاشتراك والحصص والحضور ونتايج الاختبارات وحساب الدخول بيتمسحوا خلاص، ومش هينفع ترجّعهم.</div>
      <div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-act="gerase-no">لأ</button><button class="btn danger" style="flex:1" data-act="gerase-yes" data-id="${g.id}">امسح نهائي</button></div></div>`
    : `<a class="btn line wide" style="margin-top:9px;color:#F2B8B5" data-act="gerase" data-id="${g.id}">مسح نهائي</a>`) : ''}
  </div></div>`;
};

V.cprograms = () => `<div class="screen night">${capNav('البرامج','أنواع المجموعات والأسعار')}
  <div class="pad" style="padding-top:14px">
    ${[1,2,3,4,5].map(sz => {
      const n = S.groups.filter(g => Number(g.size) === sz).length;
      return `<div class="card" style="margin-bottom:9px"><div class="row"><span>${SNAME[sz]} · اشتراك كامل</span><b>${ar(priceOf(sz,'full'))} ج.م</b></div>
        <div class="row"><span>${SNAME[sz]} · نص اشتراك</span><b>${ar(priceOf(sz,'half'))} ج.م</b></div>
        <div class="tiny muted">${SDESC[sz]} · ${ar(n)} مجموعة شغالة</div></div>`;
    }).join('')}
  </div></div>`;

V.cschedule = () => {
  const HOURS = [14,15,16,17,18];
  const GD = [['sat','السبت'],['mon','الاتنين'],['wed','الأربع'],['sun','الأحد'],['tue','التلات'],['thu','الخميس']];
  const cell = (d,h) => { const g = S.groups.find(x => (x.days||[]).includes(d) && Number(x.hour) === h); return g ? `مجموعة ${ar(g.id)}` : '—'; };
  return `<div class="screen night">${capNav('المواعيد','جدول الأسبوع')}
  <div class="pad" style="padding-top:14px">
    <div class="card">
      <div class="row" style="font-size:10px;color:#9FB9BD"><span style="width:34px"></span>${GD.map(([k,t]) => `<b style="flex:1;text-align:center;font-size:9.5px">${t}</b>`).join('')}</div>
      ${HOURS.map(h => `<div class="row" style="align-items:center"><span style="width:34px;font-size:11px;color:#9FB9BD">${HL[h]}</span>${GD.map(([d]) => `<b style="flex:1;text-align:center;font-size:9.5px;color:${S.groups.some(x => (x.days||[]).includes(d) && Number(x.hour)===h) ? '#2FD0C8' : '#5E7A80'}">${cell(d,h)}</b>`).join('')}</div>`).join('')}
    </div>
    <div class="card" style="margin-top:11px"><div class="card-t"><h2>الحصص</h2><span class="tiny muted">${ar(S.sessions.length)} حصة</span></div>
      ${S.groups.map(g => {
        const ses = S.sessions.filter(s => String(s.group_id) === String(g.id));
        return `<div class="row"><span>مجموعة ${ar(g.id)} · ${groupDaysText(g)}</span><b>${ar(ses.length)} حصة</b></div>`;
      }).join('')}
    </div>
  </div></div>`;
};

V.catt = () => `<div class="screen night">${capNav('الحضور','اختار المجموعة')}
  <div class="pad" style="padding-top:14px">
    ${S.groups.map(g => `<a class="g" data-act="cattg" data-id="${g.id}" style="margin-bottom:9px"><div class="ic">${ar(g.id)}</div>
      <div><b>مجموعة ${ar(g.id)}</b><span>${groupDaysText(g)} · ${HL[g.hour]}</span></div>
      <div class="end"><div class="n">${ar(S.sessions.filter(s => String(s.group_id) === String(g.id)).length)}</div><div class="t">حصص</div></div></a>`).join('')}
  </div></div>`;

V.cattg = () => {
  const g = byId(S.groups, S.route.p.id);
  if (!g) return V.catt();
  const ses = S.sessions.filter(s => String(s.group_id) === String(g.id)).sort((a,b) => a.date < b.date ? -1 : 1);
  return `<div class="screen night">${capNav('حضور مجموعة ' + ar(g.id), groupDaysText(g) + ' · ' + HL[g.hour])}
  <div class="pad" style="padding-top:14px">
    ${ses.map(s => S.delSes === s.id
      ? `<div class="card" style="margin-bottom:8px;border-color:rgba(255,90,90,.35)">
          <div style="font-size:12.5px;font-weight:800;margin-bottom:4px">تحذف حصة ${fmtDate(s.date)}؟</div>
          <div style="font-size:11px;color:#9FB9BD;line-height:1.5;margin-bottom:9px">الحضور اللي متسجل عليها (${ar(Object.values(s.att||{}).filter(v=>v==='present').length)} حاضر) هيتمسح معاها.</div>
          <div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-act="sesdel-no">لأ، رجّعها</button><button class="btn danger" style="flex:1" data-act="sesdel-yes" data-id="${s.id}">أيوه احذفها</button></div>
        </div>`
      : `<div class="sesrow"><a class="sesmain" data-act="catts" data-id="${s.id}" data-gid="${g.id}"><span style="font-size:12.5px">${fmtDate(s.date)}</span><b style="font-size:11px;color:#2FD0C8">${ar(Object.values(s.att||{}).filter(v=>v==='present').length)} حاضر</b></a><button class="delbtn" data-act="sesdel" data-id="${s.id}">حذف</button></div>`).join('') || `<div class="card empty"><b>مفيش حصص</b><span>ضيف مواعيد الشهر الأول</span></div>`}
    <a class="btn aqua wide" style="margin-top:4px" data-act="caddses" data-id="${g.id}">ضيف حصة</a>
  </div></div>`;
};

V.catts = () => {
  const s = byId(S.sessions, S.route.p.id);
  const g = s ? byId(S.groups, s.group_id) : null;
  if (!s || !g) return V.catt();
  const kids = S.children.filter(c => String(c.group_id) === String(g.id) && c.status === 'active');
  return `<div class="screen night">${capNav('حضور ' + fmtDate(s.date), 'مجموعة ' + ar(g.id) + ' · ' + HL[g.hour])}
  <div class="pad" style="padding-top:14px">
    ${kids.map(k => (S.delAtt && S.delAtt.sid === s.id && S.delAtt.cid === k.id)
      ? `<div class="card" style="margin-bottom:9px;border-color:rgba(255,90,90,.35)">
          <div style="font-size:13px;font-weight:800;margin-bottom:4px">تحذف ${esc(k.name)} من حصة ${fmtDate(s.date)}؟</div>
          <div style="font-size:11px;color:#9FB9BD;line-height:1.6;margin-bottom:9px">اللي متسجل عليه في الحصة دي هيتحذف ويرجع من غير تسجيل (مش حاضر ولا غايب ولا اعتذر). هو بيفضل في مجموعة ${ar(g.id)} وبيفضل ظاهر في باقي الحصص.</div>
          <div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-act="attrm-no">لأ، رجّعه</button><button class="btn danger" style="flex:1" data-act="attrm-yes" data-sid="${s.id}" data-cid="${k.id}">أيوه احذفه</button></div>
        </div>`
      : `<div class="card" style="margin-bottom:9px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div style="font-size:13px;font-weight:800">${esc(k.name)}</div><button class="attrm" data-act="attrm" data-sid="${s.id}" data-cid="${k.id}">إزالة</button></div>
      <div class="attbtns">
        <button class="attbtn ${s.att && s.att[k.id] === 'present' ? 'ok' : ''}" data-act="att" data-sid="${s.id}" data-cid="${k.id}" data-v="present">حاضر</button>
        <button class="attbtn ${s.att && s.att[k.id] === 'absent' ? 'bad' : ''}" data-act="att" data-sid="${s.id}" data-cid="${k.id}" data-v="absent">غاب</button>
        <button class="attbtn ${s.att && s.att[k.id] === 'excused' ? 'wait' : ''}" data-act="att" data-sid="${s.id}" data-cid="${k.id}" data-v="excused">اعتذر</button>
      </div></div>`).join('') || `<div class="card empty"><b>مفيش مشتركين</b><span>المجموعة لسه فاضية</span></div>`}
  </div></div>`;
};

V.caddses = () => {
  const g = byId(S.groups, S.route.p.id);
  if (!g) return V.cgroups();
  const f = S.form || {};
  const def = f.sdate || isoDate(nextDateFor(g));
  return `<div class="screen night">${capNav('ضيف حصة','مجموعة ' + ar(g.id) + ' · ' + groupDaysText(g) + ' · ' + HL[g.hour])}
    <div class="pad" style="padding-top:14px">
      <div class="card">
        <div class="field"><label>تاريخ الحصة</label><input class="input" type="date" data-f="sdate" value="${def}" /></div>
        ${f.err ? `<div class="err">${esc(f.err)}</div>` : ''}
        <button class="btn aqua wide" style="margin-top:10px" data-act="do-addses" data-id="${g.id}">ضيف الحصة</button>
      </div>
      <a class="btn line wide" style="margin-top:11px" data-act="do-addmonth" data-id="${g.id}">ضيف حصص الشهر كله</a>
    </div></div>`;
};

V.ctests = () => `<div class="screen night">${capNav('الاختبارات الشهرية','اختار الطفل')}
  <div class="pad" style="padding-top:14px">
    ${S.children.filter(c => c.status === 'active').map(k => {
      const t = S.tests.filter(x => String(x.child_id) === String(k.id)).sort((a,b) => a.created_at < b.created_at ? 1 : -1)[0];
      return `<a class="row" data-act="ctest" data-id="${k.id}" style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;margin-bottom:8px;border-radius:12px;background:#0A2A3A"><span style="display:block"><b style="display:block;font-size:13px">${esc(k.name)}</b><i style="font-style:normal;font-size:11px;color:#9FB9BD">${t ? t.month + ' · ' + ar(t.score) + ' من ١٠' : 'لسه ما اتعملش'}</i></span><b style="font-size:11px;color:#2FD0C8">${t ? 'عدّل' : 'سجّل'}</b></a>`;
    }).join('') || `<div class="card empty"><b>مفيش مشتركين</b><span>لسه مفيش أطفال نشطين</span></div>`}
  </div></div>`;

V.creports = () => `<div class="screen night">${capNav('التقارير','ملخص كل طفل')}
  <div class="pad" style="padding-top:14px">
    ${S.children.filter(c => c.status === 'active').map(k => {
      const g = byId(S.groups, k.group_id);
      const ses = g ? S.sessions.filter(s => String(s.group_id) === String(g.id)) : [];
      const pres = ses.filter(s => s.att && s.att[k.id] === 'present').length;
      const t = S.tests.filter(x => String(x.child_id) === String(k.id)).sort((a,b) => a.created_at < b.created_at ? 1 : -1)[0];
      const pay = S.requests.filter(r => String(r.child_id) === String(k.id) && r.status === 'paid').sort((a,b) => a.created_at < b.created_at ? 1 : -1)[0];
      return `<div class="card" style="margin-bottom:9px"><div class="row"><span style="font-weight:800">${esc(k.name)}</span><b>${g ? 'مجموعة ' + ar(g.id) : ''}</b></div>
        <div class="row"><span>الحضور</span><b>${ar(pres)} من ${ar(ses.length)} حصة</b></div>
        <div class="row"><span>آخر اختبار</span><b>${t ? ar(t.score) + ' من ١٠' : 'لسه'}</b></div>
        <div class="row"><span>الاشتراك</span><b>${pay ? ar(pay.amount) + ' ج.م' : 'متدفعش'}</b></div></div>`;
    }).join('') || `<div class="card empty"><b>مفيش تقارير</b><span>لسه مفيش أطفال نشطين</span></div>`}
  </div></div>`;

function usedSessions(childId) {
  return (S.sessions || []).filter(s => s.att && s.att[childId]).length;
}
function reqRow(r) {
  const k = byId(S.children, r.child_id);
  const g = byId(S.groups, r.group_id);
  if (r.kind === 'change') {
    const fg = byId(S.groups, r.from_group_id);
    return `<div class="req"><div class="ic">${esc(k ? initials(k.name) : '؟')}</div>
      <div style="flex:1;min-width:0">
        <b>${esc(k ? k.name : 'طفل')} · ${r.kind === 'renew' ? 'تجديد' : 'تغيير مواعيد'}</b>
        <span>من ${fg ? 'مجموعة ' + ar(fg.id) + ' · ' + groupDaysText(fg) + ' · ' + HL[fg.hour] : 'من غير مجموعة'}</span>
        <span>لـ ${g ? 'مجموعة ' + ar(g.id) + ' · ' + groupDaysText(g) + ' · ' + HL[g.hour] : '—'}</span>
        <span>${planWord(r.plan || 'full')} · ${ar(priceOf(g ? g.size : 0, r.plan || 'full'))} ج.م${(fg && g && priceOf(fg.size, r.plan || 'full') !== priceOf(g.size, r.plan || 'full')) ? ' بدل ' + ar(priceOf(fg.size, r.plan || 'full')) : ''}</span>
        <div class="acts">
          <button class="btn aqua" data-act="approve" data-id="${r.id}">وافق</button><button class="btn line" data-act="reject" data-id="${r.id}">ارفض</button>
        </div>
      </div></div>`;
  }
  return `<div class="req"><div class="ic">${esc(k ? initials(k.name) : '؟')}</div>
    <div style="flex:1;min-width:0">
      <b>${esc(k ? k.name : 'طفل')}</b>
      <span>${g ? 'مجموعة ' + ar(g.id) + ' · ' + groupDaysText(g) + ' · ' + HL[g.hour] : (r.days || []).map(d => (DAYS.find(x => x[0] === d) || ['', d])[1]).join(' و') + ' · ' + HL[r.hour]}</span>
      <span>${ar(r.amount)} ج.م · ${planWord(r.plan || 'full')} · ${PAY_LABEL[r.method] || r.method}</span>
      <div class="acts">
        ${r.status === 'sent' ? `<button class="btn aqua" data-act="approve" data-id="${r.id}">وافق</button><button class="btn line" data-act="reject" data-id="${r.id}">ارفض</button>` : ''}
        ${r.pay_number ? `<div class="tiny muted" style="margin:2px 0 6px">بيقول حوّل على: ${esc(r.pay_number)}</div>` : ''}
        ${r.status === 'approved' ? `<button class="btn aqua" data-act="collect" data-id="${r.id}">استلمت الفلوس</button><button class="btn line" data-act="reject" data-id="${r.id}">ارفض</button>` : ''}
      </div>
    </div></div>`;
}

V.creq = () => `<div class="screen night">${capNav('طلبات الحجز', ar(pending().length) + ' طلب مستني')}
  <div class="pad" style="padding-top:14px">
    ${pending().length ? pending().map(reqRow).join('') : `<div class="card empty"><b>مفيش طلبات جديدة</b><span>كل الطلبات اتعاملت معاها</span></div>`}
    <a class="btn line wide" style="margin-top:12px" data-go="cpay">تأكيد المدفوعات (${ar(toCollect().length)})</a>
  </div></div>`;

V.cpay = () => `<div class="screen night">${capNav('تأكيد المدفوعات', ar(toCollect().length) + ' مستني تأكيد')}
  <div class="pad" style="padding-top:14px">
    ${toCollect().length ? toCollect().map(reqRow).join('') : `<div class="card empty"><b>مفيش مدفوعات مستنية</b><span>لما توافق على طلب هيظهر هنا</span></div>`}
  </div></div>`;

V.cpaym = () => {
  return `<div class="screen night">${capNav('طرق الدفع','الأرقام اللي بتحوّل عليها')}
    <div class="pad" style="padding-top:14px">
      ${PAY_ROWS.map(m => {
        const nums = payNums(m.k);
        const row = (S.payMethods || []).find(x => x.kind === m.k);
        const hid = !!(row && row.hidden);
        return `<a class="pmrow" data-act="payedit" data-kind="${m.k}" style="opacity:${hid ? 0.5 : 1}">${m.img ? `<img class="mark" src="${m.img}" alt="${m.label}">` : m.ic}
        <div style="flex:1;min-width:0"><b>${m.label}</b><span>${hid ? 'محذوفة — مش ظاهرة لولي الأمر' : m.desc}</span></div>
        <div class="num">${nums.length ? nums.join(' · ') : '—'}</div>
        <div class="chev">${ICON.back}</div></a>
        <button class="btn ${hid ? 'ghost' : 'line'} small" style="width:100%;margin:6px 0 11px" data-act="pay-toggle" data-kind="${m.k}" data-h="${hid ? 0 : 1}">${hid ? 'رجّعها' : 'حذف'}</button>`;
      }).join('')}
    </div></div>`;
};

V.cpayedit = () => {
  const m = PAY_ROWS.find(x => x.k === S.route.p.kind) || PAY_ROWS[0];
  const nums = S.editNums || [];
  return `<div class="screen night">${capNav(m.label, 'الأرقام اللي بتحوّل عليها')}
    <div class="pad" style="padding-top:14px">
      <div class="field"><label>أرقام ${m.label}</label>
        ${nums.length ? nums.map((n, i) => `<div class="numrow"><input class="input" inputmode="tel" data-pn="${i}" value="${esc(n)}" placeholder="01xxxxxxxxx" /><a class="delbtn" data-act="pn-del" data-i="${i}">حذف</a></div>`).join('') : `<div class="hint">مفيش أرقام مضافة لـ${m.label} لحد دلوقتي.</div>`}
      </div>
      <button class="btn ghost wide" data-act="pn-add">ضيف رقم</button>
      ${m.k === 'instapay' ? `<div class="field" style="margin-top:12px"><label>لينك الدفع من إنستاباي</label><input class="input" data-pl="1" dir="ltr" value="${esc((S.payMethods.find(x => x.kind === 'instapay') || {}).pay_link || '')}" placeholder="https://ipn.eg/..." /><div class="hint">من تطبيق إنستاباي: Request money وانسخ اللينك. لو فاضي، مفيش زرار هيتحط لولي الأمر.</div></div>` : ''}
      <button class="btn aqua wide" style="margin-top:10px" data-act="pn-save">حفظ</button>
    </div></div>`;
};

V.cprices = () => {
  if (!S.capsOk) return V.cdash();
  const row = sz => `<div class="card" style="margin-bottom:9px">
      <div style="font-weight:800;font-size:13.5px">${SNAME[sz]}</div>
      <div style="display:flex;gap:8px;margin-top:9px">
        <div class="field" style="flex:1;margin:0"><label>كامل · ١٢ حصة</label><input class="input" inputmode="numeric" data-pf="${sz}f" value="${esc(priceOf(sz,'full'))}" /></div>
        <div class="field" style="flex:1;margin:0"><label>نص · ٦ حصص</label><input class="input" inputmode="numeric" data-pf="${sz}h" value="${esc(priceOf(sz,'half'))}" /></div>
      </div></div>`;
  return `<div class="screen night">${capNav('الأسعار','سعر الاشتراك لكل حجم')}
    <div class="pad" style="padding-top:14px;padding-bottom:100px">
      ${[1,2,3,4,5].map(row).join('')}
      <button class="btn aqua wide" style="margin-top:4px" data-act="price-save">حفظ الأسعار</button>
      <div class="tiny muted" style="margin-top:10px;line-height:1.8">السعر ده هو اللي بيتحسب لأي حجز جديد، وبيظهر لولي الأمر على طول بعد الحفظ. الاشتراكات القديمة بتفضل بسعرها اللي اتقفل بيه.</div>
    </div></div>`;
};

V.cgroups = () => `<div class="screen night">${capNav('المجموعات', cnt(S.groups.length, 'مجموعة واحدة', 'مجموعتين', ar(S.groups.length) + ' مجموعات'))}
  <div class="pad" style="padding-top:14px">
    ${S.groups.map(g => `<a class="g" data-act="cgroup" data-id="${g.id}" style="margin-bottom:9px">
      <div class="ic">${ar(g.id)}</div>
      <div><b>مجموعة ${ar(g.id)}</b><span>${g.size === 1 ? 'فرد واحد' : g.size === 2 ? 'فردين' : ar(g.size) + ' أفراد'} · ${groupDaysText(g)} · ${HL[g.hour]}</span></div>
      <div class="end"><div class="n">${ar(occupancy(g))}/${ar(g.size)}</div><div class="t">مشتركين</div></div></a>`).join('')}
  </div></div>`;

V.cgroup = () => {
  const g = byId(S.groups, S.route.p.id);
  if (!g) return V.cgroups();
  const kids = S.children.filter(c => String(c.group_id) === String(g.id) && c.status === 'active');
  const ses = S.sessions.filter(s => String(s.group_id) === String(g.id)).sort((a,b) => a.date < b.date ? -1 : 1);
  return `<div class="screen night">${capNav('مجموعة ' + ar(g.id), groupDaysText(g) + ' · ' + HL[g.hour])}
    <div class="pad" style="padding-top:14px">
      <div class="card"><div class="card-t"><h2>المشتركين</h2><span class="tiny muted">${ar(occupancy(g))} من ${ar(g.size)}</span></div>
        ${(g.seed_names || []).map(n => `<div class="row"><span>${esc(n)}</span><b>مشترك</b></div>`).join('')}
        ${kids.map(k => `<a class="row" data-act="cchild" data-id="${k.id}"><span>${esc(k.name)}</span><b>افتح الملف</b></a>`).join('')}
        ${!kids.length && !(g.seed_names || []).length ? `<div class="tiny muted">مفيش مشتركين لسه</div>` : ''}
      </div>
      <div class="card" style="margin-top:11px"><div class="card-t"><h2>الحصص</h2><span class="tiny muted">${ar(ses.length)} حصة</span></div>
        ${ses.map(s => `<div class="row"><span>${fmtDate(s.date)}</span><b>${ar(Object.values(s.att || {}).filter(v => v === 'present').length)} حاضر</b></div>`).join('') || `<div class="tiny muted">مفيش حصص مسجلة</div>`}
      </div>
      <a class="btn aqua wide" style="margin-top:12px" data-act="caddses" data-id="${g.id}">ضيف حصة</a>
    </div></div>`;
};

V.cchild = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.cgroups();
  const photoBlock = `<div class="pad" style="padding-top:12px;display:flex;align-items:center;gap:12px">${avatar('child', k.id, initials(k.name), 64)}<div><div style="font-size:12px;color:#9FB9BD">صورة الطفل</div><button class="btn line small" style="margin-top:6px" data-act="cap-set-child-photo" data-id="${k.id}">${PHOTO_CACHE['child:' + k.id] ? 'غيّر صورة الطفل' : 'حط صورة للطفل'}</button></div></div>`;
  const g = k.group_id ? byId(S.groups, k.group_id) : null;
  const ses = g ? S.sessions.filter(s => String(s.group_id) === String(g.id) || (s.att && s.att[k.id])).sort((a,b) => a.date < b.date ? -1 : 1) : [];
  const att = { present:0, absent:0, excused:0 };
  ses.forEach(s => { const v = s.att && s.att[k.id]; if (v) att[v]++; });
  return `<div class="screen night">${capNav('ملف ' + esc(k.name), g ? 'مجموعة ' + ar(g.id) + ' · ' + groupDaysText(g) : 'لسه ما حجزش')}
    ${photoBlock}
    <div class="pad" style="padding-top:14px">
      <div class="card"><div class="card-t"><h2>الحضور</h2><span class="tiny muted">${ar(att.present)} حاضر · ${ar(att.absent)} غايب · ${ar(att.excused)} معتذر</span></div>
        <div class="row"><span>حصص الاشتراك</span><b>${ar(usedSessions(k.id))} من ${ar(k.sub_total || 12)} · فاضل ${ar(Math.max(0, (k.sub_total || 12) - usedSessions(k.id)))}</b></div>
        <div class="row"><span>الاشتراك</span><b>${g ? ar(priceOf(g.size, planOf(k))) + ' ج.م · ' + planWord(planOf(k)) : planWord(planOf(k))}</b></div>
        <div style="display:flex;gap:8px;margin:2px 0 4px">
          <button class="attbtn ${(k.sub_total || 12) === 12 ? 'ok' : ''}" data-act="subtot" data-id="${k.id}" data-v="12">اشتراك كامل · ١٢</button>
          <button class="attbtn ${(k.sub_total || 12) === 6 ? 'ok' : ''}" data-act="subtot" data-id="${k.id}" data-v="6">نص اشتراك · ٦</button>
        </div>
        ${ses.map(s => { const sg = byId(S.groups, s.group_id) || g; return `<div class="attrow"><div class="d"><b>${fmtDate(s.date)}</b><span>${HL[sg.hour]} · مجموعة ${ar(sg.id)}</span></div>
          <div class="attbtns">
            <button class="attbtn ${s.att && s.att[k.id] === 'present' ? 'ok' : ''}" data-act="att" data-sid="${s.id}" data-cid="${k.id}" data-v="present">حاضر</button>
            <button class="attbtn ${s.att && s.att[k.id] === 'absent' ? 'bad' : ''}" data-act="att" data-sid="${s.id}" data-cid="${k.id}" data-v="absent">غاب</button>
            <button class="attbtn ${s.att && s.att[k.id] === 'excused' ? 'wait' : ''}" data-act="att" data-sid="${s.id}" data-cid="${k.id}" data-v="excused">اعتذر</button>
          </div></div>`; }).join('') || `<div class="tiny muted">مفيش حصص للمجموعة دي</div>`}
      </div>
      ${g && !ses.length ? `<a class="btn aqua wide" style="margin-top:12px" data-act="caddses" data-id="${g.id}">ضيف حصة للمجموعة</a>` : ''}
      <a class="btn line wide" style="margin-top:12px" data-act="cedit" data-id="${k.id}">تعديل المواعيد والمجموعة</a>
      <a class="btn aqua wide" style="margin-top:9px" data-act="ctest" data-id="${k.id}">اختبار الشهر</a>
      ${S.delKid === k.id ? `<div class="card" style="margin-top:12px;border:1px solid #C08A2E">
        <div style="font-size:12.5px;color:#FFD9A0;margin-bottom:10px">هيتحذف ${esc(k.name)} من كل القوايم والشاشات، وطلباته وحضوره ونتايج اختباره تفضل محفوظة. تقدر ترجّعه من الأرشيف وقت ما تحب.</div>
        <div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-act="cdel-no">لأ</button><button class="btn danger" style="flex:1" data-act="cdel-yes" data-id="${k.id}">أيوه أرشفه</button></div></div>`
      : `<a class="btn line wide" style="margin-top:9px;color:#FFD9A0" data-act="cdel" data-id="${k.id}">أرشفة الطفل</a>`}
      ${S.capsOk ? (S.delKidX === k.id ? `<div class="card" style="margin-top:12px;border:1px solid #B4402F">
        <div style="font-size:12.5px;color:#F2B8B5;margin-bottom:10px">مسح نهائي لـ${esc(k.name)}: كل طلباته وحضوره ونتايج اختباره بيتمسحوا خلاص، ومش هينفع ترجّعه.</div>
        <div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-act="cerase-no">لأ</button><button class="btn danger" style="flex:1" data-act="cerase-yes" data-id="${k.id}">امسح نهائي</button></div></div>`
      : `<a class="btn line wide" style="margin-top:9px;color:#F2B8B5" data-act="cerase" data-id="${k.id}">مسح نهائي</a>`) : ''}
    </div></div>`;
};

V.cedit = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.cgroups();
  const cur = k.group_id ? byId(S.groups, k.group_id) : null;
  const sel = S.route.p.sel ? byId(S.groups, S.route.p.sel) : null;
  if (sel) {
    const pl = planOf(k);
    const priceNote = `<div class="row"><span>الاشتراك</span><b>${ar(priceOf(sel.size, pl))} ج.م${cur && priceOf(cur.size, pl) !== priceOf(sel.size, pl) ? ' بدل ' + ar(priceOf(cur.size, pl)) : ''}</b></div>
      <div class="row"><span>نوع الاشتراك</span><b>${planWord(pl)} · ${ar(planSessions(pl))} حصة</b></div>`;
    return `<div class="screen night">${capNav('تعديل مواعيد ' + k.name, 'بيتحفظ على طول')}
      <div class="pad" style="padding-top:14px">
        <div class="card">
          <div class="row"><span>من</span><b>${cur ? 'مجموعة ' + ar(cur.id) + ' · ' + groupDaysText(cur) + ' · ' + HL[cur.hour] : 'من غير مجموعة'}</b></div>
          <div class="row"><span>لـ</span><b>مجموعة ${ar(sel.id)} · ${groupDaysText(sel)} · ${HL[sel.hour]}</b></div>
          ${priceNote}
          <div class="tiny muted" style="margin-top:8px">حضور ${esc(k.name)} القديم بيفضل زي ما هو، والمواعيد الجديدة بتسري من دلوقتي.</div>
        </div>
        <button class="btn aqua wide" style="margin-top:12px" data-act="ceditsave" data-id="${k.id}" data-gid="${sel.id}">حفظ التغيير</button>
        <a class="btn line wide" style="margin-top:9px" data-act="cedit" data-id="${k.id}">اختار مجموعة تانية</a>
      </div></div>`;
  }
  return `<div class="screen night">${capNav('تعديل مواعيد ' + k.name, cur ? 'دلوقتي: مجموعة ' + ar(cur.id) + ' · ' + groupDaysText(cur) + ' · ' + HL[cur.hour] : 'من غير مجموعة')}
    <div class="pad" style="padding-top:14px">
      ${S.groups.map(g => {
        const free = g.size - occupancy(g);
        const isCur = cur && g.id === cur.id;
        return `<a class="pmrow" style="${isCur ? 'border-color:#2FD0C8' : ''}" data-act="ceditpick" data-id="${k.id}" data-gid="${g.id}">
          <div class="ic">${ar(g.id)}</div>
          <div style="flex:1;min-width:0"><b>مجموعة ${ar(g.id)}${isCur ? ' · الحالية' : ''}</b><span>${g.size === 1 ? 'فرد واحد' : g.size === 2 ? 'فردين' : ar(g.size) + ' أفراد'} · ${groupDaysText(g)} · ${HL[g.hour]}</span><span>${ar(priceOf(g.size, planOf(k)))} ج.م · ${isCur ? 'فيه ' + ar(free) : free > 0 ? 'متاح ' + ar(free) : 'ملان'}</span></div>
          <div class="num">${isCur ? '' : 'اختار'}</div></a>`;
      }).join('')}
    </div></div>`;
};

V.ctest = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.cgroups();
  const t = S.route.p.scores || {};
  const scored = Object.keys(t).filter(x => t[x]);
  const avg = scored.length ? (scored.reduce((a,b) => a + Number(t[b]), 0) / scored.length) : 0;
  const month = MONTHS[new Date().getMonth()];
  return `<div class="screen night">${capNav('اختبار ' + month, esc(k.name))}
    <div class="pad" style="padding-top:14px">
      <div class="card">
        ${SKILLS.map((s, i) => `<div class="skillrow"><span>${s}</span>
          <select class="scb" data-skill="${i}" style="width:64px;height:28px">
            <option value="">—</option>
            ${[1,2,3,4,5,6,7,8,9,10].map(v => `<option value="${v}" ${String(t[i]) === String(v) ? 'selected' : ''}>${ar(v)}</option>`).join('')}
          </select></div>`).join('')}
      </div>
      <div class="card" style="margin-top:11px">
        <div class="row"><span>النتيجة</span><b>${scored.length ? ar(avg.toFixed(1)) : '—'} من ١٠</b></div>
        <div class="row"><span>المهارات اللي اتقيست</span><b>${ar(scored.length)} من ${ar(SKILLS.length)}</b></div>
      </div>
      <button class="btn aqua wide" style="margin-top:12px" data-act="save-test" data-id="${k.id}">حفظ النتيجة</button>
    </div></div>`;
};


V.cpass = () => {
  const p = S.route.p || {};
  const f = S.form;
  if (p.done) return `<div class="screen night">${capNav('الباسورد الجديد','اتظبط خلاص')}
    <div class="pad" style="padding-top:14px">
      <div class="card">
        <div class="row"><span>الكابتن</span><b>${esc(p.name || '')}</b></div>
        <div class="row"><span>الموبايل</span><b>${esc(p.mobile || '')}</b></div>
        <div class="row"><span>الباسورد الجديد</span><b class="pwnew">${esc(p.done)}</b></div>
      </div>
      <div class="pwarn">الباسورد ده مش هيتعرض تاني. خده دلوقتي وابعته للكابتن.</div>
      <button class="btn aqua wide" style="margin-top:12px" data-act="passdone">تم</button>
    </div></div>`;
  return `<div class="screen night">${capNav('تغيير الباسورد', esc(p.name || '') + ' · ' + esc(p.mobile || ''))}
    <div class="pad" style="padding-top:14px">
      <div class="field"><label>الباسورد الجديد</label><div class="passwrap"><input class="input" type="password" data-f="npass" value="${esc(f.npass || '')}" /><button type="button" class="eye" data-act="toggle-pass" aria-label="إظهار الباسورد">${ICON_EYE}</button></div><div class="hint">٨ حروف أو أرقام على الأقل</div></div>
      <div class="field"><label>الباسورد الجديد تاني</label><div class="passwrap"><input class="input" type="password" data-f="npass2" value="${esc(f.npass2 || '')}" /><button type="button" class="eye" data-act="toggle-pass" aria-label="إظهار الباسورد">${ICON_EYE}</button></div></div>
      ${f.err ? `<div class="err">${esc(f.err)}</div>` : ''}
      <button class="btn aqua wide" style="margin-top:12px" data-act="set-pass">حفظ الباسورد</button>
    </div></div>`;
};

V.carchive = () => {
  if (!S.capsOk) return V.cdash();
  const gs = (S.guardiansAll || []).filter(g => g.archived_at);
  const ks = (S.childrenAll || []).filter(k => k.archived_at && !(S.guardiansAll || []).some(g => String(g.id) === String(k.guardian_id) && g.archived_at));
  return `<div class="screen night">${capNav('الأرشيف', ar(gs.length + ks.length) + ' حساب')}
  <div class="pad" style="padding-top:14px">
    <div class="card"><div class="card-t"><h2>أولياء أمور موقوفين</h2><span class="tiny muted">${ar(gs.length)}</span></div>
      ${gs.map(g => `<div class="row"><span>${esc(g.name)}<i style="display:block;font-style:normal;font-size:11px;color:#9FB9BD">${esc(g.mobile)}</i></span><button class="btn line small" data-act="restore-g" data-id="${g.id}">استرجاع</button></div>`).join('') || `<div class="tiny muted">مفيش</div>`}
    </div>
    <div class="card" style="margin-top:11px"><div class="card-t"><h2>أطفال موقوفين</h2><span class="tiny muted">${ar(ks.length)}</span></div>
      ${ks.map(k => `<div class="row"><span>${esc(k.name)}</span><button class="btn line small" data-act="restore-k" data-id="${k.id}">استرجاع</button></div>`).join('') || `<div class="tiny muted">مفيش</div>`}
    </div>
  </div></div>`;
};

async function loadPayLog() {
  try { S.payLog = await api('/rest/v1/rpc/p_pay_log', { method:'POST', auth: token(), body:{} }); S.payLogErr = null; }
  catch (e) { S.payLog = []; S.payLogErr = arErr(e && e.message); }
  render();
}

V.cpaylog = () => {
  if (!S.capsOk) return V.cdash();
  if (!S.payLog) { loadPayLog(); return `<div class="screen night">${capNav('عمليات الدفع','بتحمّل')}<div class="pad" style="padding-top:14px"><div class="tiny muted">لحظة…</div></div></div>`; }
  const rows = S.payLog || [];
  const now = new Date(); const dayKey = now.toDateString();
  const sum = f => rows.filter(f).reduce((a, r) => a + Number(r.amount || 0), 0);
  const today = sum(r => new Date(r.confirmed_at).toDateString() === dayKey);
  const month = sum(r => { const d = new Date(r.confirmed_at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
  const fmt = ts => { const d = new Date(ts); return ar(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' · ' + ar(d.getHours() % 12 || 12) + (d.getHours() < 12 ? ' ص' : ' م'); };
  return `<div class="screen night">${capNav('عمليات الدفع', ar(rows.length) + ' عملية')}
    <div class="pad" style="padding-top:14px">
      <div class="card">
        <div class="row"><span>النهاردة</span><b>${ar(today)} ج.م</b></div>
        <div class="row"><span>الشهر ده</span><b>${ar(month)} ج.م</b></div>
      </div>
      ${S.payLogErr ? `<div class="err">${esc(S.payLogErr)}</div>` : ''}
      <div class="card" style="margin-top:11px">
        ${rows.length ? rows.map(r => `<div class="row" style="align-items:flex-start;flex-direction:column;gap:3px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)">
          <div style="display:flex;justify-content:space-between;width:100%"><b style="font-size:13px">${esc(r.child || '—')}</b><b style="font-size:13px;color:#2FD0C8">${ar(r.amount)} ج.م</b></div>
          <div style="font-size:11px;color:#9FB9BD">${esc(r.guardian || '')} · ${esc(PAY_LABEL[r.method] || r.method || '')}${r.pay_number ? ' · على ' + esc(r.pay_number) : ''}</div>
          <div style="font-size:11px;color:#9FB9BD">${r.confirmed_by ? 'أكّدها: ' + esc(r.confirmed_by) : 'مش مسجل مين أكّدها'} · ${fmt(r.confirmed_at)}</div>
        </div>`).join('') : `<div class="tiny muted">مفيش عمليات دفع لسه</div>`}
      </div>
    </div></div>`;
};

async function loadInvites() {
  try { S.invites = await api('/rest/v1/rpc/p_invite_list', { method:'POST', auth: token(), body:{} }) || []; }
  catch (e) { S.invites = []; S.invErr = arErr(e && e.message); }
  render();
}
const INV_STATE = { ok: ['متاح', 'ok'], used: ['مستخدم', 'new'], cancelled: ['ملغي', 'warn'], expired: ['منتهي', 'warn'] };

V.cinvites = () => {
  if (!S.captain) return V.clogin();
  if (!S.invites) { loadInvites(); return `<div class="screen night">${capNav('أكواد الدعوة','بتحمّل')}<div class="pad" style="padding-top:14px"><div class="tiny muted">لحظة…</div></div></div>`; }
  const f = S.invForm;
  const rows = S.invites || [];
  return `<div class="screen night">${capNav('أكواد الدعوة', rows.length ? cnt(rows.length, 'كود واحد', 'كودين', ar(rows.length) + ' أكواد') : 'مفيش أكواد')}
    <div class="pad" style="padding-top:14px">
      ${S.invDone ? `<div class="card" style="border:1px solid #2FD0C8"><div class="tiny muted">الكود الجديد — ابعته لولي الأمر</div>
        <div style="font-size:26px;font-weight:800;letter-spacing:4px;color:#2FD0C8;text-align:center;margin:10px 0">${esc(S.invDone.code)}</div>
        <div class="tiny muted" style="text-align:center">لينك الموقع: osama-simple-academy.surge.sh</div>
        <div style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost" style="flex:1" data-act="inv-copy" data-code="${esc(S.invDone.code)}">انسخ الكود</button><button class="btn aqua" style="flex:1" data-act="inv-done">تم</button></div></div>` : ''}
      ${!f ? `<button class="btn aqua wide" data-act="inv-new">كود جديد</button>` : `<div class="card">
        <div class="field"><label>اسم العيلة (اختياري)</label><input class="input" data-f="invnote" value="${esc(f.note||'')}" placeholder="مثال: عيلة محمد شاكر" /></div>
        <div class="field"><label>الكود يفضل صالح لمدة</label>
          <div style="display:flex;gap:8px">${[7,14,30].map(d => `<button class="attbtn ${Number(f.days||14) === d ? 'ok' : ''}" style="flex:1" data-act="inv-days" data-v="${d}">${ar(d)} أيام</button>`).join('')}</div></div>
        ${S.invErr ? `<div class="err">${esc(S.invErr)}</div>` : ''}
        <div style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost" style="flex:1" data-act="inv-cancelform">إلغاء</button><button class="btn aqua" style="flex:1" data-act="inv-create">اعمل الكود</button></div></div>`}
      ${S.invErr && !f ? `<div class="err">${esc(S.invErr)}</div>` : ''}
      <div class="card" style="margin-top:12px">
        ${rows.length ? rows.map(i => {
          const st = INV_STATE[i.state] || ['—', 'warn'];
          return `<div class="row" style="flex-direction:column;align-items:stretch;gap:4px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.07)">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <b style="font-size:19px;letter-spacing:3px;direction:ltr">${esc(i.code)}</b>
              <span class="tag ${st[1]}">${st[0]}</span>
            </div>
            ${i.note ? `<div style="font-size:11.5px;color:#9FB9BD">${esc(i.note)}</div>` : ''}
            <div style="font-size:11px;color:#9FB9BD">${i.state === 'used' ? 'استخدمه: ' + esc(i.used_name || '—') + (i.used_mobile ? ' · ' + esc(i.used_mobile) : '') : 'لحد ' + fmtDay(i.expires_at)}</div>
            <div style="display:flex;gap:8px;margin-top:6px">
              <button class="btn ghost small" style="flex:1" data-act="inv-copy" data-code="${esc(i.code)}">انسخ</button>
              ${i.state === 'ok' ? `<button class="btn line small" style="flex:1;color:#F2B8B5" data-act="inv-cancel" data-id="${i.id}">إلغاء الكود</button>` : ''}
              <button class="btn line small" style="flex:1;color:#F2B8B5" data-act="inv-del" data-id="${i.id}">حذف</button>
            </div></div>`;
        }).join('') : `<div class="tiny muted">مفيش أكواد لسه — اعمل أول كود من فوق</div>`}
      </div>
    </div></div>`;
};

V.ccaps = () => `<div class="screen night">${capNav('الكباتن', cnt(S.captains.length, 'كابتن واحد', 'كابتنين', ar(S.captains.length) + ' كباتن'))}
  <div class="pad" style="padding-top:14px">
    ${S.captains.map(c => {
      const g = S.guardians && S.guardians.find(x => x.mobile === c.mobile);
      const me = S.me && S.me.mobile === c.mobile;
      return `<div class="card" style="margin-bottom:9px"><div class="row"><span style="display:flex;align-items:center;gap:9px">${g ? avatar('captain', g.id, initials(g.name), 36) : ''}<span>${esc(g ? g.name : 'كابتن')}${me ? ' (انت)' : ''}</span></span><b>${esc(c.mobile)}</b></div>
        ${c.is_owner ? `<div class="tiny muted" style="margin-top:4px">صاحب الحساب — بيضيف ويحذف</div>` : ''}
        <div style="display:flex;gap:8px;margin-top:9px">${g ? `<button class="btn line small" style="flex:1" data-act="cap-set-captain-photo" data-id="${g.id}">${PHOTO_CACHE['captain:' + g.id] ? 'غيّر الصورة' : 'حط صورة'}</button>` : ''}${S.capsOk ? `<button class="btn line small" style="flex:1" data-act="passopen" data-mob="${esc(c.mobile)}">تغيير الباسورد</button>` : ''}${(!me && !c.is_owner) ? `<button class="btn line small" style="flex:1" data-act="delcap" data-mob="${esc(c.mobile)}">احذف الكابتن</button>` : ''}</div></div>`;
    }).join('') || `<div class="card empty"><b>مفيش كباتن</b><span>ضيف كابتن من تحت</span></div>`}
    <a class="btn aqua wide" style="margin-top:12px" data-go="caddcap">ضيف كابتن جديد</a>
  </div></div>`;

V.caddcap = () => {
  const f = S.form;
  return `<div class="screen night">${capNav('كابتن جديد','الاسم والرقم والباسورد')}
    <div class="pad" style="padding-top:14px">
      <div class="field"><label>اسم الكابتن</label><input class="input" data-f="cname" value="${esc(f.cname||'')}" placeholder="اسم الكابتن" /></div>
      <div class="field"><label>رقم الموبايل</label><input class="input" inputmode="tel" data-f="cmobile" value="${esc(f.cmobile||'')}" placeholder="رقم الموبايل" /></div>
      <div class="field"><label>الباسورد</label><div class="passwrap"><input class="input" type="password" data-f="cpass" value="${esc(f.cpass || '')}" /><button type="button" class="eye" data-act="toggle-pass" aria-label="إظهار الباسورد">${ICON_EYE}</button></div><div class="hint">٨ حروف أو أرقام على الأقل</div></div>
      <div class="field"><label>الباسورد تاني</label><div class="passwrap"><input class="input" type="password" data-f="cpass2" value="${esc(f.cpass2 || '')}" /><button type="button" class="eye" data-act="toggle-pass" aria-label="إظهار الباسورد">${ICON_EYE}</button></div></div>
      ${f.err ? `<div class="err">${esc(f.err)}</div>` : ''}
      <button class="btn aqua wide" style="margin-top:10px" data-act="add-captain">ضيف الكابتن</button>
    </div></div>`;
};

V.cguardian = () => {
  const k = byId(S.children, S.route.p.id);
  return `<div class="screen night">${capNav('ملف ولي الأمر','بياناته')}
    <div class="pad" style="padding-top:14px">
      <div class="card"><div class="kv"><span>الطفل</span><b>${k ? esc(k.name) : ''}</b></div>
        <div class="kv"><span>الحالة</span><b>${k ? (k.status === 'active' ? 'مشترك' : k.status === 'pending' ? 'طلب الحجز عند الكابتن' : 'لسه ما حجزش') : ''}</b></div></div>
      <a class="btn line wide danger" style="margin-top:12px" data-act="del-child" data-id="${k ? k.id : ''}">حذف حساب الطفل</a>
    </div></div>`;
};

function render() {
  const el = document.getElementById('app');
  if (!S.capsOk && (S.route.n === 'ccaps' || S.route.n === 'caddcap' || S.route.n === 'carchive' || S.route.n === 'cpaylog' || S.route.n === 'cprices')) { S.route = { n:'cdash', p:{} }; }
  const v = V[S.route.n] || V.clogin;
  el.innerHTML = v();
  if (S.session && S.captain && S.route.n !== 'clogin' && !el.querySelector('.bnav')) {
    const cur = S.route.n === 'cme' ? 'cme' : (S.route.n === 'cdash' ? 'cdash' : 'menu');
    el.insertAdjacentHTML('beforeend', '<div style="height:78px"></div>' + BNAV(cur));
  }
  if (S.msg) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;bottom:18px;left:16px;right:16px;background:#2FD0C8;color:#04202E;padding:11px 14px;border-radius:12px;font-size:12.5px;font-weight:800;text-align:center;z-index:50';
    d.textContent = S.msg;
    el.appendChild(d);
  }
  window.scrollTo(0, 0);
}
function go(n, p) { S.menu = false; S.delSes = null; S.delAtt = null; S.delKid = null; S.delGuard = null; S.delKidX = null; S.delGuardX = null; S.promoAsk = null; S.stack.push({ n:S.route.n, p:S.route.p }); S.route = { n, p: p || {} }; S.form = {}; render(); }
function back() { const prev = S.stack.pop(); S.route = prev || { n:'cdash', p:{} }; render(); }

document.addEventListener('input', e => {
  const f = e.target.getAttribute('data-f');
  if (f) S.form[f] = e.target.value;
});
document.addEventListener('change', e => {
  const sk = e.target.getAttribute('data-skill');
  if (sk !== null && sk !== undefined) {
    S.route.p.scores = S.route.p.scores || {};
    S.route.p.scores[sk] = e.target.value;
    render();
  }
});

function readNums() {
  const els = [...document.querySelectorAll('[data-pn]')].sort((a, b) => Number(a.getAttribute('data-pn')) - Number(b.getAttribute('data-pn')));
  if (!els.length) return (S.editNums || []).slice();
  return els.map(el => el.value);
}
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-go],[data-act]');
  if (!t) return;
  const act = t.getAttribute('data-act');
    if (act === 'view-photo') { openViewer(t.getAttribute('data-kind'), t.getAttribute('data-id')); return; }
  const goTo = t.getAttribute('data-go');
  try {
    if (act === 'menu') { S.menu = !S.menu; render(); return; }
    if (act === 'set-my-photo') { pickPhoto('captain', S.me.id, 'سويم'); return; }
    if (act === 'cap-set-guardian-photo' || act === 'cap-set-captain-photo') { pickPhoto('captain', t.getAttribute('data-id'), 'سويم'); return; }
    if (act === 'cap-set-child-photo') { pickPhoto('child', t.getAttribute('data-id'), 'سويم'); return; }
    if (act === 'inv-new') { S.invForm = { days: 14, note: '' }; S.invErr = null; S.invDone = null; render(); return; }
    if (act === 'inv-cancelform') { S.invForm = null; S.invErr = null; render(); return; }
    if (act === 'inv-days') { S.invForm = S.invForm || { note: '' }; S.invForm.days = Number(t.getAttribute('data-v')); render(); return; }
    if (act === 'inv-done') { S.invDone = null; render(); return; }
    if (act === 'inv-copy') {
      const c = t.getAttribute('data-code');
      try { await navigator.clipboard.writeText(c); toast('اتنسخ'); } catch (e) { toast('الكود: ' + c); }
      return;
    }
    if (act === 'inv-create') {
      const note = (S.invForm && S.invForm.note) || '';
      const days = (S.invForm && Number(S.invForm.days)) || 14;
      try {
        const r = await api('/rest/v1/rpc/p_invite_new', { method:'POST', auth: token(), body:{ p_note: note, p_days: days } });
        S.invForm = null; S.invErr = null; S.invDone = r && r[0] ? r[0] : r;
        await loadInvites(); toast('اتعمل كود جديد');
      } catch (e) { S.invErr = arErr(e && e.message); render(); }
      return;
    }
    if (act === 'price-save') {
      const nums = {};
      document.querySelectorAll('[data-pf]').forEach(el => { nums[el.getAttribute('data-pf')] = Number(String(el.value).replace(/[^0-9]/g, '')) || 0; });
      const full = [1,2,3,4,5].map(s => nums[s + 'f']);
      const half = [1,2,3,4,5].map(s => nums[s + 'h']);
      if (full.some(x => !x) || half.some(x => !x)) { toast('اكتب سعر لكل حجم في الكامل والنص'); return; }
      try {
        await api('/rest/v1/rpc/p_prices_save', { method:'POST', auth: token(), body:{ p_full: full, p_half: half } });
        await refresh();
        toast('الأسعار اتحفظت');
      } catch (e) { toast(arErr(e && e.message)); }
      render();
      return;
    }
    if (act === 'inv-del') {
      const id = t.getAttribute('data-id');
      if (!confirm('تحذف الكود ده من القايمة نهائي؟')) return;
      try { await api('/rest/v1/rpc/p_invite_delete', { method:'POST', auth: token(), body:{ p_id: id } }); await loadInvites(); toast('الكود اتحذف'); }
      catch (e) { toast(arErr(e && e.message)); }
      return;
    }
    if (act === 'inv-cancel') {
      const id = t.getAttribute('data-id');
      try { await api('/rest/v1/rpc/p_invite_cancel', { method:'POST', auth: token(), body:{ p_id: id } }); await loadInvites(); toast('الكود اتلغي'); }
      catch (e) { toast(arErr(e && e.message)); }
      return;
    }
    if (act === 'pay-toggle') {
      const kind = t.getAttribute('data-kind');
      const h = t.getAttribute('data-h') === '1';
      const row = (S.payMethods || []).find(x => x.kind === kind);
      const nums = row && Array.isArray(row.numbers) ? row.numbers : [];
      try {
        await api('/rest/v1/p_pay_methods?on_conflict=kind', { method:'POST', auth: token(), body: { kind, numbers: nums, hidden: h, updated_at: new Date().toISOString() }, prefer:'resolution=merge-duplicates,return=representation' });
        const rows = await api('/rest/v1/p_pay_methods?select=*', { auth: token() }).catch(() => []);
        S.payMethods = rows || [];
        toast(h ? 'اتحذفت من عند ولي الأمر' : 'رجعت تاني');
      } catch (e) { toast(arErr(e && e.message)); }
      render();
      return;
    }
    if (act === 'toggle-pass') {
      const w = t.closest('.passwrap');
      if (w) {
        const i = w.querySelector('input'); const on = i.type === 'password';
        i.type = on ? 'text' : 'password';
        t.classList.toggle('on', on);
        t.innerHTML = on ? ICON_EYE_OFF : ICON_EYE;
        t.setAttribute('aria-label', on ? 'إخفاء الباسورد' : 'إظهار الباسورد');
      }
      return;
    }
    if (act === 'passopen') {
      const mob = t.getAttribute('data-mob');
      const nm = t.getAttribute('data-name');
      const gg = (S.guardiansAll || []).find(x => x.mobile === mob);
      go('cpass', { mobile: mob, name: nm || (gg ? gg.name : 'حساب') });
      return;
    }
    if (act === 'set-pass') {
      const f = S.form; const p = S.route.p || {};
      const p1 = String(f.npass || ''), p2 = String(f.npass2 || '');
      if (p1.length < 8) { f.err = 'الباسورد ٨ حروف أو أرقام على الأقل'; render(); return; }
      if (p1 !== p2) { f.err = 'الباسورد مش زي بعضه'; render(); return; }
      f.err = '';
      await api('/rest/v1/rpc/p_set_pass', { method:'POST', auth: token(), body:{ p_mobile: p.mobile, p_pass: p1 } });
      S.form = {}; S.route.p = { mobile: p.mobile, name: p.name, done: p1 }; render(); return;
    }
    if (act === 'passdone') { back(); return; }
    if (act === 'refresh') { await refresh(); render(); toast('اتحدث'); return; }
    if (act === 'menu-close') { S.menu = false; render(); return; }
    if (goTo) { go(goTo); return; }
    if (act === 'back') { back(); return; }
    if (act === 'logout') { logout(); S.stack = []; S.route = { n:'clogin', p:{} }; render(); return; }
    if (act === 'cgroup') { go('cgroup', { id: t.getAttribute('data-id') }); return; }
    if (act === 'cparent') { go('cparent', { id: t.getAttribute('data-id') }); return; }
    if (act === 'payedit') {
      const kind = t.getAttribute('data-kind');
      S.editNums = payNums(kind).slice();
      go('cpayedit', { kind });
      S.editNums = payNums(kind).slice();
      render();
      return;
    }
    if (act === 'pn-add') {
      S.editNums = readNums().concat(['']);
      render();
      return;
    }
    if (act === 'pn-del') {
      const i = Number(t.getAttribute('data-i'));
      const cur = readNums(); cur.splice(i, 1); S.editNums = cur; render();
      return;
    }
    if (act === 'pn-save') {
      const kind = S.route.p.kind;
      const nums = readNums().map(x => x.replace(/\s|-/g, '')).filter(Boolean);
      for (const n of nums) if (!/^[0-9]{7,15}$/.test(n)) { toast('فيه رقم مش مظبوط'); return; }
      const uniq = [...new Set(nums)];
      const body = { kind, numbers: uniq, updated_at: new Date().toISOString() };
      if (kind === 'instapay') {
        const el = document.querySelector('[data-pl]');
        const l = el ? String(el.value || '').trim() : '';
        if (l && !/^https?:\/\//i.test(l)) { toast('اللينك لازم يبدأ بـ https://'); return; }
        body.pay_link = l || null;
      }
      await api('/rest/v1/p_pay_methods?on_conflict=kind', { method: 'POST', auth: token(), body, prefer: 'resolution=merge-duplicates,return=representation' });
      await refresh();
      S.editNums = payNums(kind).slice();
      toast('اتحفظ');
      return;
    }
    if (act === 'cattg') { go('cattg', { id: t.getAttribute('data-id') }); return; }
    if (act === 'catts') { go('catts', { id: t.getAttribute('data-id'), gid: t.getAttribute('data-gid') }); return; }
    if (act === 'cchild') { go('cchild', { id: t.getAttribute('data-id') }); return; }
    if (act === 'ctest') { go('ctest', { id: t.getAttribute('data-id'), scores:{} }); return; }

    if (act === 'do-login') {
      const f = S.form;
      const mobile = String(f.mobile || '').trim();
      const pass = String(f.pass || '');
      if (!mobile || !pass) { f.err = 'اكتب الرقم والباسورد'; render(); return; }
      f.err = '';
      await signin(mobile, pass);
      await loadMe();
      if (!S.captain) { logout(); S.form = { err: 'الحساب ده مش حساب كابتن' }; render(); return; }
      await refresh(); S.stack = []; S.route = { n:'cdash', p:{} }; render(); return;
    }
    if (act === 'add-captain') {
      const f = S.form;
      const name = String(f.cname || '').trim();
      const mobile = String(f.cmobile || '').trim();
      const pass = String(f.cpass || '');
      const pass2 = String(f.cpass2 || '');
      if (!name) { f.err = 'اكتب اسم الكابتن'; render(); return; }
      if (mobile.length < 8) { f.err = 'اكتب رقم موبايل صح'; render(); return; }
      if (pass.length < 8) { f.err = 'الباسورد ٨ حروف أو أرقام على الأقل'; render(); return; }
      if (pass !== pass2) { f.err = 'الباسورد مش زي بعضه'; render(); return; }
      f.err = '';
      const capTok = token(), capSess = S.session;
      const existing = (S.guardiansAll || []).find(x => x.mobile === mobile);
      if (existing) {
        if ((S.captains || []).some(c => c.mobile === mobile)) { f.err = 'الرقم ده كابتن بالفعل'; render(); return; }
        await api('/rest/v1/rpc/p_set_captain', { method:'POST', auth: capTok, body:{ p_mobile: mobile, p_make: true } });
        await refresh(); S.form = {}; toast('الرقم ده كان مسجل كولي أمر — بقى كابتن بباسورده اللي عنده'); go('ccaps'); return;
      }
      const r = await api('/auth/v1/signup', { method:'POST', body:{ email:'m' + mobile + '@osama-swim-academy.surge.sh', password: pass } });
      if (!r || !r.access_token) throw new Error('الرقم ده متسجل قبل كده — افتح حسابه من أولياء الأمور واضغط «خليه كابتن»');
      const uid = r.user.id;
      try {
        await api('/rest/v1/rpc/p_captain_new', { method:'POST', auth: capTok, body:{ p_id: uid, p_name: name, p_mobile: mobile } });
      } catch (e1) {
        await api('/rest/v1/rpc/p_captain_abort', { method:'POST', auth: capTok, body:{ p_id: uid } }).catch(() => {});
        throw e1;
      }
      S.session = capSess; localStorage.setItem(SKEY, JSON.stringify(capSess));
      await refresh(); toast('اتضاف الكابتن'); go('ccaps'); return;
    }
    if (act === 'delcap') {
      const mob = t.getAttribute('data-mob');
      if (!confirm('تحذف ' + mob + ' من الكباتن؟ حسابه كولي أمر وأطفاله هيفضلوا زي ما هم.')) return;
      await api('/rest/v1/rpc/p_set_captain', { method:'POST', auth: token(), body:{ p_mobile: mob, p_make: false } });
      await refresh(); toast('بقى ولي أمر بس'); render(); return;
    }
    if (act === 'promote' || act === 'demote') { S.promoAsk = { mob: t.getAttribute('data-mob'), make: act === 'promote' }; render(); return; }
    if (act === 'promo-no') { S.promoAsk = null; render(); return; }
    if (act === 'promo-yes') {
      const mob = t.getAttribute('data-mob'); const make = t.getAttribute('data-make') === '1';
      S.promoAsk = null;
      await api('/rest/v1/rpc/p_set_captain', { method:'POST', auth: token(), body:{ p_mobile: mob, p_make: make } });
      await refresh(); toast(make ? 'بقى كابتن' : 'بقى ولي أمر بس'); render(); return;
    }
    if (act === 'gerase') { S.delGuardX = t.getAttribute('data-id'); render(); return; }
    if (act === 'gerase-no') { S.delGuardX = null; render(); return; }
    if (act === 'gerase-yes') {
      const gid3 = t.getAttribute('data-id');
      S.delGuardX = null;
      await api('/rest/v1/rpc/p_erase_guardian', { method:'POST', auth: token(), body:{ p_id: gid3 } });
      await refresh(); toast('اتمسح نهائي'); go('cparents'); return;
    }
    if (act === 'cerase') { S.delKidX = t.getAttribute('data-id'); render(); return; }
    if (act === 'cerase-no') { S.delKidX = null; render(); return; }
    if (act === 'cerase-yes') {
      const kidId2 = t.getAttribute('data-id');
      S.delKidX = null;
      await api('/rest/v1/rpc/p_erase_child', { method:'POST', auth: token(), body:{ p_id: kidId2 } });
      await refresh(); toast('اتمسح نهائي'); go('cchildren'); return;
    }
    if (act === 'restore-g') {
      await api('/rest/v1/rpc/p_restore_guardian', { method:'POST', auth: token(), body:{ p_id: t.getAttribute('data-id') } });
      await refresh(); toast('رجع زي ما كان'); render(); return;
    }
    if (act === 'restore-k') {
      await api('/rest/v1/rpc/p_restore_child', { method:'POST', auth: token(), body:{ p_id: t.getAttribute('data-id') } });
      await refresh(); toast('رجع زي ما كان'); render(); return;
    }
    if (act === 'approve') {
      const rid = t.getAttribute('data-id');
      const r = byId(S.requests, rid);
      if (!r) return;
      if (r.kind === 'change') {
        const tg = byId(S.groups, r.group_id);
        if (!tg) { toast('المجموعة مش موجودة'); return; }
        if (occupancy(tg) >= tg.size) { toast('المجموعة اتملت — ارفض الطلب أو وسّعها'); return; }
      }
      let gid = r.group_id;
      if (!gid) {
        const same = g => g.size === r.size && g.hour === r.hour && (g.days || []).length === (r.days || []).length &&
          (r.days || []).every(d => (g.days || []).indexOf(d) >= 0);
        const found = S.groups.filter(same)[0];
        if (found) gid = found.id;
        else {
          const made = await api('/rest/v1/p_groups?select=id,size,days,hour,created_at', { method:'POST', auth: token(), prefer:'return=representation',
            body:[{ size: r.size, days: r.days, hour: r.hour, seed_names: [] }] });
          gid = made && made[0] ? made[0].id : null;
        }
      }
      await api('/rest/v1/p_requests?id=eq.' + rid, { method:'PATCH', auth: token(), body:{ status:'approved', group_id: gid } });
      if (r.child_id) {
        const kidBody = { status:'active', group_id: gid };
        if (r.plan) kidBody.sub_total = planSessions(r.plan);
        // A renewal starts a fresh cycle: the counter counts only what is marked from now.
        if (r.kind === 'renew') kidBody.cycle_started_at = new Date().toISOString();
        await api('/rest/v1/p_children?id=eq.' + r.child_id, { method:'PATCH', auth: token(), body: kidBody });
      }
      await refresh(); toast('اتوافق على الطلب'); render(); return;
    }
    if (act === 'reject') {
      const rid = t.getAttribute('data-id');
      const r = byId(S.requests, rid);
      await api('/rest/v1/p_requests?id=eq.' + rid, { method:'PATCH', auth: token(), body:{ status:'rejected' } });
      if (r && r.child_id) await api('/rest/v1/p_children?id=eq.' + r.child_id, { method:'PATCH', auth: token(), body:{ status:'none', group_id:null } });
      await refresh(); render(); return;
    }
    if (act === 'collect') {
      const rid = t.getAttribute('data-id');
      const r = byId(S.requests, rid);
      await api('/rest/v1/p_requests?id=eq.' + rid, { method:'PATCH', auth: token(), body:{ status:'paid' } });
      if (r && r.child_id) await api('/rest/v1/p_children?id=eq.' + r.child_id, { method:'PATCH', auth: token(), body:{ status:'active', group_id: r.group_id } });
      S.payLog = null;
      await refresh(); toast('اتأكد الدفع والحجز'); render(); return;
    }
    if (act === 'subtot') {
      const id = t.getAttribute('data-id'), v = Number(t.getAttribute('data-v'));
      await api('/rest/v1/p_children?id=eq.' + id, { method:'PATCH', auth: token(), body:{ sub_total: v } });
      await refresh(); toast('اتحفظ'); render(); return;
    }
    if (act === 'cedit') { go('cedit', { id: t.getAttribute('data-id') }); return; }
    if (act === 'ceditpick') { go('cedit', { id: t.getAttribute('data-id'), sel: t.getAttribute('data-gid') }); return; }
    if (act === 'ceditsave') {
      const kid = byId(S.children, t.getAttribute('data-id'));
      const g = byId(S.groups, t.getAttribute('data-gid'));
      if (!kid || !g) return;
      if (String(kid.group_id) !== String(g.id) && occupancy(g) >= g.size) { toast('المجموعة دي ملانة'); return; }
      await api('/rest/v1/p_children?id=eq.' + kid.id, { method:'PATCH', auth: token(), body:{ group_id: g.id } });
      await refresh(); toast('اتحفظت المواعيد الجديدة'); go('cchild', { id: kid.id }); return;
    }
    if (act === 'caddses') { go('caddses', { id: t.getAttribute('data-id') }); return; }
    if (act === 'sesdel') { S.delSes = t.getAttribute('data-id'); render(); return; }
    if (act === 'cdel') { S.delKid = t.getAttribute('data-id'); render(); return; }
    if (act === 'cdel-no') { S.delKid = null; render(); return; }
    if (act === 'cdel-yes') {
      const kidId = t.getAttribute('data-id');
      S.delKid = null;
      if (S.busy) return;
      S.busy = true;
      try {
        await api('/rest/v1/rpc/p_archive_child', { method:'POST', auth: token(), body:{ p_id: kidId } });
        S.busy = false;
        await refresh(); toast('اتأرشف — ترجّعه من الأرشيف'); go('cchildren'); return;
      } catch (err) { S.busy = false; toast(arErr(err.message)); render(); return; }
    }
    if (act === 'gdel') { S.delGuard = t.getAttribute('data-id'); render(); return; }
    if (act === 'gdel-no') { S.delGuard = null; render(); return; }
    if (act === 'gdel-yes') {
      const gid2 = t.getAttribute('data-id');
      S.delGuard = null;
      if (S.busy) return;
      S.busy = true;
      try {
        await api('/rest/v1/rpc/p_archive_guardian', { method:'POST', auth: token(), body:{ p_id: gid2 } });
        S.busy = false;
        await refresh(); toast('اتأرشف — ترجّعه من الأرشيف'); go('cparents'); return;
      } catch (err) { S.busy = false; toast(arErr(err.message)); render(); return; }
    }
    if (act === 'sesdel-no') { S.delSes = null; render(); return; }
    if (act === 'sesdel-yes') {
      const id = t.getAttribute('data-id');
      S.delSes = null;
      await api('/rest/v1/p_sessions?id=eq.' + id, { method:'DELETE', auth: token() });
      await refresh(); toast('اتحذفت الحصة'); render(); return;
    }
    if (act === 'do-addses') {
      const gid = t.getAttribute('data-id');
      const f = S.form;
      const d = String(f.sdate || '').trim() || isoDate(nextDateFor(byId(S.groups, gid) || {}));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { f.err = 'اختار التاريخ'; render(); return; }
      if (S.busy) return;
      S.busy = true;
      try {
        const fresh = await api('/rest/v1/p_sessions?select=id&group_id=eq.' + gid + '&date=eq.' + d, { auth: token() });
        if (fresh && fresh.length) { f.err = 'الحصة دي متسجلة خلاص'; S.busy = false; render(); return; }
        await api('/rest/v1/p_sessions', { method:'POST', auth: token(), body:[{ group_id: Number(gid), date: d, att: {} }] });
        f.err = '';
        await refresh(); S.busy = false; toast('اتضافت الحصة'); go('cattg', { id: gid });
      } catch (err) {
        S.busy = false;
        f.err = /duplicate|unique|23505/i.test(String(err && err.message)) ? 'الحصة دي متسجلة خلاص' : arErr(err && err.message);
        render();
      }
      return;
    }
    if (act === 'do-addmonth') {
      const gid = t.getAttribute('data-id');
      const g = byId(S.groups, gid);
      if (S.busy) return;
      S.busy = true;
      try {
        const rows = await api('/rest/v1/p_sessions?select=date&group_id=eq.' + gid, { auth: token() });
        const have = (rows || []).map(r => r.date);
        const want = monthDatesFor(g).filter(d => have.indexOf(d) < 0);
        if (!want.length) { S.busy = false; await refresh(); toast('حصص الشهر متسجلة خلاص'); return; }
        await api('/rest/v1/p_sessions?on_conflict=group_id,date', { method:'POST', auth: token(), prefer:'resolution=ignore-duplicates', body: want.map(d => ({ group_id: Number(gid), date: d, att: {} })) });
        await refresh(); S.busy = false; toast('اتضافت ' + ar(want.length) + ' حصة'); go('cattg', { id: gid });
      } catch (err) {
        S.busy = false; await refresh();
        toast(/duplicate|unique|23505/i.test(String(err && err.message)) ? 'فيه حصص متسجلة خلاص' : arErr(err && err.message));
      }
      return;
    }
    if (act === 'attrm') { S.delAtt = { sid: t.getAttribute('data-sid'), cid: t.getAttribute('data-cid') }; render(); return; }
    if (act === 'attrm-no') { S.delAtt = null; render(); return; }
    if (act === 'attrm-yes') {
      const sid = t.getAttribute('data-sid'), cid = t.getAttribute('data-cid');
      S.delAtt = null;
      const s = byId(S.sessions, sid);
      const att = Object.assign({}, (s && s.att) || {});
      delete att[cid];
      await api('/rest/v1/p_sessions?id=eq.' + sid, { method:'PATCH', auth: token(), body:{ att } });
      await refresh(); toast('اتحذف من الحصة'); render(); return;
    }
    if (act === 'att') {
      const sid = t.getAttribute('data-sid'), cid = t.getAttribute('data-cid'), v = t.getAttribute('data-v');
      const s = byId(S.sessions, sid);
      const att = Object.assign({}, (s && s.att) || {});
      att[cid] = att[cid] === v ? null : v;
      if (!att[cid]) delete att[cid];
      await api('/rest/v1/p_sessions?id=eq.' + sid, { method:'PATCH', auth: token(), body:{ att } });
      await refresh(); render(); return;
    }
    if (act === 'save-test') {
      const id = t.getAttribute('data-id');
      const sc = S.route.p.scores || {};
      const vals = Object.keys(sc).filter(k2 => sc[k2]).map(k2 => Number(sc[k2]));
      const score = vals.length ? Math.round((vals.reduce((a,b) => a + b, 0) / vals.length) * 10) / 10 : 0;
      await api('/rest/v1/p_tests', { method:'POST', auth: token(), body:[{ child_id: id, month: MONTHS[new Date().getMonth()], score, scores: sc }] });
      await refresh(); toast('اتحفظت النتيجة'); back(); return;
    }
    if (act === 'del-child') {
      const id = t.getAttribute('data-id');
      await api('/rest/v1/p_children?id=eq.' + id, { method:'DELETE', auth: token() });
      await refresh(); toast('اتحذف'); go('cgroups'); return;
    }
  } catch (err) {
    S.form.err = arErr(err && err.message);
    render();
  }
});

(async function boot() {
  await restore();
  if (S.session) {
    try {
      await loadMe();
      if (S.captain) {
        await refresh();
        const h = (location.hash || '').replace('#','');
        S.route = { n: (h && V[h]) ? h : 'cdash', p:{} };
      }
      else logout();
    } catch (e) { logout(); }
  }
  render();
})();
