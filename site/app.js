/* ============ config ============ */
const SB = 'https://gyytvvdpcjpwmamlwxru.supabase.co';
const KEY = 'sb_publishable_r52_e6UkiCUW9hv87NTY4w_tvG6OEXJ';
const SKEY = 'osama_simple_session_v1';

const DAYS = [['sat','السبت'],['sun','الأحد'],['mon','الاتنين'],['tue','التلات'],['wed','الأربع'],['thu','الخميس']];
const DAYIDX = {sat:6,sun:0,mon:1,tue:2,wed:3,thu:4};
const HOURS = [14,15,16,17,18];
const HL = {14:'٢ م',15:'٣ م',16:'٤ م',17:'٥ م',18:'٦ م'};
const PRICE = {1:1800,2:1000,3:850,4:800,5:750};
const SNAME = {1:'برايفيت ١ — فرد واحد',2:'برايفيت ٢ — فردين',3:'مجموعة ٣ أفراد',4:'مجموعة ٤ أفراد',5:'مجموعة ٥ أفراد'};
const SDESC = {1:'طفلك لوحده في الحصة',2:'طفلين في الحصة',3:'٣ أطفال في الحصة',4:'٤ أطفال في الحصة',5:'٥ أطفال في الحصة'};
const NUM = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const ar = n => String(n).split('').map(c => /[0-9]/.test(c) ? NUM[+c] : c).join('');
const unar = s => String(s).replace(/[٠-٩]/g, d => String(NUM.indexOf(d)));
const cnt = (n, one, two, many) => n === 1 ? one : n === 2 ? two : many;
function normMobile(v) {
  let x = String(v || '').replace(/[^0-9+]/g, '');
  x = x.replace(/^\+?20/, '0');
  if (/^1\d{9}$/.test(x)) x = '0' + x;
  return x;
}
const PAY_LABEL = {instapay:'إنستاباي', fawry:'فوري', etisalat:'اتصالات كاش', vodafone:'فودافون كاش', cash:'كاش'};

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
function planSwitch(pl) {
  return `<div class="planpick">
    <button class="plbtn ${pl === 'full' ? 'on' : ''}" data-act="set-plan" data-v="full">اشتراك كامل · ١٢ حصة</button>
    <button class="plbtn ${pl === 'half' ? 'on' : ''}" data-act="set-plan" data-v="half">نص اشتراك · ٦ حصص</button>
  </div>`;
}
function usedSessions(childId) {
  return (S.sessions || []).filter(s => s.att && s.att[childId]).length;
}
function payNums(kind) {
  const row = (S.payMethods || []).find(x => x.kind === kind);
  return row && Array.isArray(row.numbers) ? row.numbers.filter(Boolean) : [];
}
function payLink(kind) {
  const row = (S.payMethods || []).find(x => x.kind === kind);
  const l = row && row.pay_link ? String(row.pay_link).trim() : '';
  return /^https?:\/\//i.test(l) ? l : '';
}
function ussdHref(num, amount) {
  const n = String(num || '').replace(/[^0-9]/g, '');
  const a = String(Math.round(Number(amount) || 0));
  if (!n || !a || a === '0') return '';
  return 'tel:*9*7*' + n + '*' + a + '%23';
}
function chosenNum(method) {
  const arr = payNums(method);
  if (S.payNumMethod === method && arr.indexOf(S.payNum) >= 0) return S.payNum;
  return arr[0] || null;
}
function numPicker(method) {
  const arr = payNums(method);
  if (arr.length < 2) return '';
  const cur = chosenNum(method);
  return `<div class="card" style="margin-top:11px"><div class="card-t"><h2>حوّل على أي رقم</h2><span class="tiny muted">${ar(arr.length)} أرقام</span></div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${arr.map(n => `<button class="btn ${n === cur ? 'aqua' : 'line'} small" style="letter-spacing:.5px" data-act="pick-num" data-m="${method}" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>`;
}
const SKILLS = ['البابلز','ستار فرونت','ستار باك','الطفو سوبر مان','باك سوبر مان','ضربات الرجلين','وقوف في المية','كاتشات','النفس','حرة كاملة ٢٥م','الظهر كاملة ٢٥م','الصدر كاملة ٢٥م','الفراشة كاملة ٢٥م','الدوران','الغطس','الوقوف على اليدين','الزحف المائي','الطفو على الظهر','التنفس تحت الماء','الوثب من البلوك'];
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

/* ============ state ============ */
const S = { route:{n:'home',p:{}}, stack:[], session:null, me:null, captain:false, archived:false, isCap:false, payNum:null, payNumMethod:null, updatedAt:null,
  groups:[], gcounts:{}, children:[], requests:[], sessions:[], tests:[], busy:false, msg:'' };

/* ============ supabase ============ */
function headers(auth) {
  const h = { 'apikey': KEY, 'Content-Type': 'application/json' };
  if (auth) h['Authorization'] = 'Bearer ' + auth;
  return h;
}
async function api(path, opts) {
  opts = opts || {};
  const res = await fetch(SB + path, {
    method: opts.method || 'GET',
    headers: headers(opts.auth),
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const txt = await res.text();
  let data = null;
  try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
  if (!res.ok) throw new Error((data && (data.message || data.msg || data.error_description)) || ('HTTP ' + res.status));
  return data;
}
function arErr(m){
  const s = String(m || '');
  if (/Invalid login credentials/i.test(s)) return 'الرقم أو الباسورد غلط';
  if (/already registered|already been registered/i.test(s)) return 'الرقم ده متسجل قبل كده — ادخل بيه';
  if (/duplicate key|p_guardians_mobile_key|p_guardians_mobile/i.test(s)) return 'الرقم ده متسجل قبل كده — ادخل بيه';
  if (/Password should be/i.test(s)) return 'الباسورد ٨ حروف أو أرقام على الأقل';
  if (/Failed to fetch|NetworkError|Load failed/i.test(s)) return 'في مشكلة في الاتصال، جرّب تاني';
  return 'حصل خطأ، جرّب تاني';
}
function token() { return S.session ? S.session.access_token : null; }
async function signup(mobile, pass) {
  const r = await api('/auth/v1/signup', { method:'POST', body:{ email:'m' + mobile + '@osama-swim-academy.surge.sh', password: pass } });
  if (!r.access_token) throw new Error('تعذر إنشاء الحساب');
  S.session = r; localStorage.setItem(SKEY, JSON.stringify(r));
}
async function signin(mobile, pass) {
  // الحسابات القديمة اتعملت بـ @swim.local — بنجربها، والدومين اللي نجح بنفتكره للرقم ده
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
  S.archived = !!(S.me && S.me.archived_at);
  S.captain = false;
  S.isCap = false;
  const cap = await api('/rest/v1/rpc/p_am_captain', { method:'POST', auth: token(), body:{} }).catch(() => false);
  S.isCap = cap === true;
}
async function refresh() {
  if (!S.session) { S.groups = []; S.children = []; S.requests = []; return; }
  await loadPrices();
  const t = token();
  const uid = S.session.user.id;
  const q = '&guardian_id=eq.' + uid;
  const [groups, children, requests, sessions, tests, payRows, gcounts] = await Promise.all([
    api('/rest/v1/p_groups?select=*&order=id', { auth: t }),
    api('/rest/v1/p_children?select=*&order=created_at' + q, { auth: t }),
    api('/rest/v1/p_requests?select=*&order=created_at.desc' + q, { auth: t }),
    api('/rest/v1/rpc/p_my_sessions', { method:'POST', auth: t, body:{} }),
    api('/rest/v1/p_tests?select=*', { auth: t }),
    api('/rest/v1/p_pay_methods?select=*', { auth: t }).catch(() => []),
    api('/rest/v1/rpc/p_group_counts', { method:'POST', auth: t, body:{} }).catch(() => [])
  ]);
  S.payMethods = payRows || [];
  S.gcounts = {};
  (gcounts || []).forEach(r => { S.gcounts[r.group_id] = r.taken; });
  S.groups = groups || []; S.children = (children || []).filter(k => !k.archived_at);
  S.requests = (requests || []).filter(r => !r.child_id || S.children.some(k => String(k.id) === String(r.child_id)));
  S.sessions = sessions || []; S.tests = tests || [];
  S.updatedAt = Date.now();
}

/* ============ helpers ============ */
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const byId = (arr, id) => arr.find(x => String(x.id) === String(id));
function groupDaysText(g) { return (g.days || []).map(d => (DAYS.find(x => x[0] === d) || ['', d])[1]).join(' و'); }
function occupancy(g) {
  const t = S.gcounts && S.gcounts[g.id];
  if (typeof t === 'number') return t;
  return (g.seed_names || []).length + S.children.filter(c => String(c.group_id) === String(g.id) && c.status === 'active').length;
}
function findGroup(days, hour, size) {
  return S.groups.find(g => g.size === size && g.hour === hour && g.days.length === days.length &&
    days.every(d => g.days.indexOf(d) >= 0));
}
function nextSession(g) {
  const now = new Date();
  for (let i = 0; i < 8; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    const key = Object.keys(DAYIDX).find(k => DAYIDX[k] === d.getDay());
    if (key && g.days.indexOf(key) >= 0) {
      if (i === 0 && now.getHours() >= g.hour) continue;
      return d;
    }
  }
  return now;
}
function initials(name) { const p = String(name).trim().split(/\s+/); return p.length > 1 ? p[0][0] + ' ' + p[1][0] : p[0].slice(0,2); }
function timeAr(ts) {
  if (!ts) return '';
  const d = new Date(ts), m = d.getMinutes();
  let h = d.getHours(); const suf = h < 12 ? 'ص' : 'م';
  h = h % 12; if (h === 0) h = 12;
  return ar(h) + ':' + ar(String(m).padStart(2, '0')) + ' ' + suf;
}
function syncRow() {
  return `<div class="syncrow"><span>آخر تحديث ${timeAr(S.updatedAt) || '—'}</span><button class="btn line small" data-act="refresh">تحديث</button></div>`;
}
function toast(msg) { S.msg = msg; render(); setTimeout(() => { S.msg = ''; render(); }, 2600); }

/* ============ shell ============ */
const ICON = {
  back:'<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  chev:'<svg class="chev" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  home:'<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  kids:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.2 2.7-5.3 6-5.3s6 2.1 6 5.3"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6"/><path d="M17.4 14.9c2.1.6 3.6 2.3 3.6 4.4"/>',
  tag:'<path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h6l8 8-6.5 6.5L5 11.5z"/><circle cx="8.6" cy="8.6" r="1.2"/>',
  user:'<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-3.6 3.3-5.8 7.5-5.8s7.5 2.2 7.5 5.8"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  eye:'<svg viewBox="0 0 24 24"><path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  eyeOff:'<svg viewBox="0 0 24 24"><path d="M4 4l16 16"/><path d="M9.7 6.9A9.7 9.7 0 0 1 12 6.5c6 0 9.5 5.5 9.5 5.5a17 17 0 0 1-2.9 3.4"/><path d="M6.4 8.5A16.6 16.6 0 0 0 2.5 12S6 17.5 12 17.5c1 0 1.9-.15 2.7-.4"/></svg>'
};
function passField(f, hint) {
  const shown = !!S.showPass;
  return `<div class="field"><label>الباسورد</label><div class="passwrap"><input class="input" type="${shown ? 'text' : 'password'}" data-f="pass" value="${esc(f.pass || '')}" autocomplete="${S.route.n === 'login' ? 'current-password' : 'new-password'}" /><button type="button" class="eye${shown ? ' on' : ''}" data-act="toggle-pass" aria-label="${shown ? 'إخفاء الباسورد' : 'إظهار الباسورد'}">${shown ? ICON.eyeOff : ICON.eye}</button></div>${hint ? `<div class="hint">${hint}</div>` : ''}</div>`;
}
function navbar(title, sub, back) {
  return `<div class="navbar"><a class="iconbtn" data-act="back">${ICON.back}</a><div><h1>${title}</h1><div class="sub">${sub || ''}</div></div></div>`;
}
function tabbar(active) {
  const items = [['home','الرئيسية',ICON.home],['children','أطفالي',ICON.kids],['prices','الأسعار',ICON.tag],['account','ولي الأمر',ICON.user]];
  return `<div class="tabbar" style="grid-template-columns:repeat(4,1fr)">` + items.map(([k,label,ic]) =>
    k === active ? `<div class="tab on"><svg viewBox="0 0 24 24">${ic}</svg><span>${label}</span></div>`
                 : `<a class="tab" data-go="${k}"><svg viewBox="0 0 24 24">${ic}</svg><span>${label}</span></a>`).join('') + `</div>`;
}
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
function appbar() {
  return `<div class="appbar"><div class="mark"><svg viewBox="0 0 24 24"><path d="M2 9.5c2.3 0 2.3-2.6 4.6-2.6S8.9 9.5 11.2 9.5s2.3-2.6 4.6-2.6S18.1 9.5 20.4 9.5"/><path d="M2 15c2.3 0 2.3-2.6 4.6-2.6S8.9 15 11.2 15s2.3-2.6 4.6-2.6S18.1 15 20.4 15"/></svg></div><div><div class="brand-t">سويم</div><div class="brand-s">تعليم وتدريب السباحة للأطفال</div></div></div>`;
}
function dots(done, total) {
  let out = '';
  for (let i = 0; i < total; i++) out += `<i class="${i < done ? 'on' : ''}"></i>`;
  return `<div class="dots">${out}</div>`;
}

/* ============ guardian views ============ */
const V = {};
S.form = {};

V.home = () => `<div class="screen">${appbar()}
  ${S.session ? syncRow() : ''}
  <div class="pad">
    <div class="hero"><div class="hero-in"><h1>سجّل أطفالك في دقيقة</h1>
      <div class="hero-actions">
        <a class="btn aqua" data-go="${S.session ? 'children' : 'register'}">سجّل أطفالك</a>
        <a class="btn ghost" data-go="${S.session ? 'children' : 'login'}">احجز حصة</a>
      </div></div></div>
    <div class="facts">
      <div class="fact"><b>٥ أنواع</b><span>مجموعات</span></div>
      <div class="fact"><b>ساعة</b><span>مدة الحصة</span></div>
      <div class="fact"><b>٣ أيام</b><span>في الأسبوع</span></div>
    </div>
    <div class="card steps">
      <div class="card-t"><h2>التسجيل في ٣ خطوات</h2></div>
      <div class="step"><div class="n">١</div><div><b>اكتب اسمك ورقمك وباسورد، وعدد أطفالك</b></div></div>
      <div class="step"><div class="n">٢</div><div><b>اختار ميعاد ونوع المجموعة</b></div></div>
      <div class="step"><div class="n">٣</div><div><b>الكابتن يوافق ويأكدلك</b></div></div>
    </div>
  </div>${tabbar('home')}</div>`;

V.register = () => {
  const f = S.form;
  const n = Math.max(0, Math.min(5, Number(unar(f.count === undefined ? '٢' : f.count)) || 0));
  let names = '';
  for (let i = 0; i < n; i++) names += `<div style="display:flex;gap:8px;margin-bottom:8px"><input class="input" style="flex:2" data-f="name${i}" value="${esc(f['name'+i] || '')}" placeholder="اسم الطفل ${ar(i+1)} واللقب" /><input class="input" style="flex:1" inputmode="numeric" data-f="age${i}" value="${esc(f['age'+i] || '')}" placeholder="السن (اختياري)" /></div>`;
  return `<div class="screen">${navbar('التسجيل','حساب ولي الأمر والأطفال')}
    <div class="pad" style="padding-top:14px">
      <div class="steps3"><div class="stp on"><span>الحساب</span></div><div class="stp"><span>الأطفال</span></div><div class="stp"><span>الحجز</span></div></div>
      <div class="field"><label>كود الدعوة</label><input class="input" dir="ltr" style="text-align:center;letter-spacing:3px;font-weight:800;text-transform:uppercase" data-f="code" value="${esc(f.code||'')}" placeholder="A7K2M9" /><div class="hint">الكود اللي الكابتن بعتهولك. من غيره مفيش حساب.</div></div>
      <div class="field"><label>اسمك</label><input class="input" data-f="gname" value="${esc(f.gname||'')}" placeholder="اسم ولي الأمر" /></div>
      <div class="field"><label>رقم موبايل ولي الأمر</label><input class="input" inputmode="tel" data-f="mobile" value="${esc(f.mobile||'')}" placeholder="رقم الموبايل" /></div>
      ${passField(f, '٨ حروف أو أرقام على الأقل')}
      <div class="field"><label>عدد الأطفال</label><input class="input" inputmode="numeric" data-f="count" value="${esc(f.count === undefined ? '٢' : f.count)}" /><div class="hint">اكتب عدد الأطفال بالأرقام، ٥ أطفال كحد أقصى</div></div>
      <div class="field"><label>أسماء الأطفال (الاسم واللقب)</label><div>${names}</div></div>
      ${f.err ? `<div class="err">${esc(f.err)}</div>` : ''}
      <div class="hint" style="margin-top:10px;line-height:1.9">أوافق على حفظ بيانات الطفل (الاسم، السن، البرنامج، المجموعة، المواعيد) وبيانات ولي الأمر (الاسم، رقم الموبايل) لأغراض التسجيل ومتابعة الحصص والتقارير والاختبارات الشهرية داخل أكاديمية كابتن أسامة، وعلى التواصل معي على الرقم المسجل بخصوص تدريب الطفل.</div>
      <button class="btn aqua wide" style="margin-top:10px" data-act="do-register">حفظ</button>
      <div style="text-align:center;margin-top:12px;font-size:12px">عندك حساب؟ <a style="color:#0F8E8C;font-weight:800" data-go="login">ادخل بيه</a></div>
    </div></div>`;
};

V.resume = () => {
  const f = S.form;
  const mob = String((S.session && S.session.user && S.session.user.email) || '').replace(/^m/, '').replace(/@swim\.local$/, '');
  return `<div class="screen">${navbar('كمّل تسجيلك','فاضل خطوة واحدة')}
    <div class="pad" style="padding-top:14px">
      <div class="card"><b>حسابك اتعمل، بس لسه مش مربوط بالأكاديمية</b>
        <span style="display:block;margin-top:7px;line-height:1.85;color:#5E7A80;font-size:12.5px">اكتب كود الدعوة واسمك ورقمك عشان نكمّل، أو سجّل خروج وابدأ من جديد.</span></div>
      <div class="field"><label>كود الدعوة</label><input class="input" dir="ltr" style="text-align:center;letter-spacing:3px;font-weight:800;text-transform:uppercase" data-f="code" value="${esc(f.code||'')}" placeholder="A7K2M9" /></div>
      <div class="field"><label>اسمك</label><input class="input" data-f="gname" value="${esc(f.gname||'')}" placeholder="اسم ولي الأمر" /></div>
      <div class="field"><label>رقم موبايل ولي الأمر</label><input class="input" inputmode="tel" data-f="mobile" value="${esc(f.mobile||mob)}" placeholder="رقم الموبايل" /></div>
      ${f.err ? `<div class="err">${esc(f.err)}</div>` : ''}
      <button class="btn aqua wide" style="margin-top:10px" data-act="do-resume">كمّل التسجيل</button>
      <button class="btn line wide" style="margin-top:9px" data-act="logout">تسجيل الخروج</button>
    </div></div>`;
};
V.login = () => {
  const f = S.form;
  return `<div class="screen">${navbar('دخول','بحساب ولي الأمر')}
    <div class="pad loginwrap">
      <h1>ادخل على حسابك</h1><p>بنفس رقم الموبايل والباسورد اللي سجلت بيهم.</p>
      <div class="field"><label>رقم الموبايل</label><input class="input" inputmode="tel" data-f="mobile" value="${esc(f.mobile||'')}" /></div>
      ${passField(f, '')}
      <div class="hint" style="margin-top:4px">نسيت الباسورد؟ كلّم الكابتن وهو يظبطلك واحد جديد.</div>
      ${f.err ? `<div class="err">${esc(f.err)}</div>` : ''}
      <button class="btn aqua wide" style="margin-top:10px" data-act="do-login">دخول</button>
      <div style="text-align:center;margin-top:12px;font-size:12px"><a style="color:#0F8E8C;font-weight:800" data-go="register">سجّل حساب جديد</a></div>
    </div></div>`;
};

function childLine(k) {
  if (k.status === 'active') { const g = byId(S.groups, k.group_id); if (g) return 'مجموعة ' + ar(g.id) + ' · ' + groupDaysText(g) + ' · ' + HL[g.hour]; return 'مشترك'; }
  if (k.status === 'pending') return 'طلب الحجز عند الكابتن';
  return 'لسه ما حجزش';
}
V.children = () => {
  if (!S.session) return V.login();
  const kids = S.children;
  return `<div class="screen"><div class="navbar"><div><h1>أطفالي</h1><div class="sub">كل أطفالك في مكان واحد</div></div></div>
    ${syncRow()}
    <div class="pad" style="padding-top:14px">
      ${kids.length === 0 ? `<div class="card empty"><b>مفيش أطفال</b><span>ضيف طفلك الأول من تحت</span></div>` : ''}
      ${kids.map(k => `<div class="kid">
        <a class="kidmain" data-child="${k.id}">
          <div class="av">${esc(initials(k.name))}</div>
          <div class="kb"><b>${esc(k.name)}</b><span class="s">${esc(childLine(k))}</span></div>
        </a>
        ${k.status === 'none' ? `<span class="bookbtn" data-act="book" data-id="${k.id}">احجز له</span>` : `<span class="kidchev" data-child="${k.id}">${ICON.chev}</span>`}
      </div>`).join('')}
      ${kids.some(k => k.status === 'none') ? `<button class="btn aqua wide" style="margin-top:12px" data-act="mbook">احجز لأطفالك مع بعض</button>` : ''}
      <a class="btn ${kids.some(k => k.status === 'none') ? 'line' : 'aqua'} wide" style="margin-top:${kids.some(k => k.status === 'none') ? '9' : '12'}px" data-go="addchild">إضافة طفل</a>
    </div>${tabbar('children')}</div>`;
};

V.addchild = () => {
  if (!S.session) return V.login();
  const f = S.form;
  return `<div class="screen">${navbar('إضافة طفل','اسم الطفل وسنه')}
    <div class="pad" style="padding-top:14px">
      <div class="field"><label>اسم الطفل (الاسم واللقب)</label><input class="input" data-f="cname" value="${esc(f.cname||'')}" placeholder="اسم الطفل واللقب" /></div>
      <div class="field"><label>سن الطفل</label><input class="input" inputmode="numeric" data-f="cage" value="${esc(f.cage||'')}" placeholder="السن بالأرقام" /><div class="hint">اكتب السن بالأرقام</div></div>
      ${f.err ? `<div class="err">${esc(f.err)}</div>` : ''}
      <button class="btn aqua wide" style="margin-top:10px" data-act="do-addchild">حفظ</button>
    </div></div>`;
};

V.child = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.children();
  const g = k.group_id ? byId(S.groups, k.group_id) : null;
  const ses = g ? S.sessions.filter(s => String(s.group_id) === String(g.id) || (s.att && s.att[k.id])) : [];
  const att = ses.filter(s => s.att && s.att[k.id] === 'present').length;
  const tests = S.tests.filter(t => String(t.child_id) === String(k.id)).sort((a,b) => a.created_at < b.created_at ? 1 : -1);
  let body;
  if (!g) {
    body = `<div class="card empty"><div class="eic"><svg viewBox="0 0 24 24">${ICON.cal}</svg></div>
      <b>${k.status === 'pending' ? 'طلبك عند الكابتن' : 'لسه ما حجزش'}</b>
      <span>${k.status === 'pending' ? 'الكابتن هيوافق ويأكد الحجز، وبعدها هتلاقي كل حاجة هنا' : 'اختار ميعاد ونوع المجموعة، والكابتن هيأكد الحجز'}</span>
      ${k.status === 'pending' ? `<a class="btn line wide" style="margin-top:14px" data-go="children">رجوع للأطفال</a><button class="btn line wide" style="margin-top:9px;color:#B4402F" data-act="cancel-req" data-id="${k.id}">إلغاء الطلب</button>`
        : `<a class="btn aqua wide" style="margin-top:14px" data-act="book" data-id="${k.id}">احجز ل${esc(k.name)}</a>`}</div>`;
  } else {
    const nx = nextSession(g);
    const dstr = ar(nx.getDate()) + ' ' + MONTHS[nx.getMonth()];
    body = `<div class="hero"><div class="hero-in"><div class="hero-k">الحصة الجاية</div>
        <h1>${(DAYS.find(d => DAYIDX[d[0]] === nx.getDay()) || ['', ''])[1]} ${dstr} · ${HL[g.hour]}</h1>
        <div class="hero-s">مجموعة ${ar(g.id)} — الحصة ساعة</div></div></div>
      <div class="card" style="margin-top:11px"><div class="card-t"><h2>الحضور</h2><span class="tiny muted">${ar(att)} من ${cnt(ses.length, 'حصة واحدة', 'حصتين', ar(ses.length) + ' حصص')}</span></div>${dots(att, ses.length)}</div>
      <div class="card" style="margin-top:11px"><div class="card-t"><h2>نتايج الاختبارات</h2><span class="tiny muted">${tests.length ? ar(tests.length) + ' ' + (tests.length === 1 ? 'اختبار' : tests.length === 2 ? 'اختبارين' : 'اختبارات') : 'لسه ما اتعملش'}</span></div>
        ${tests.length ? tests.map(t => {
          const open = S.openTest === t.id;
          const sc = t.scores || {};
          const keys = Object.keys(sc).filter(i => sc[i]).sort((a,b) => Number(a) - Number(b));
          const kword = keys.length === 1 ? 'مهارة واحدة' : keys.length === 2 ? 'مهارتين' : ar(keys.length) + ' مهارات';
          return `<div class="tstrow"><a class="tstmain" data-act="opentest" data-id="${t.id}">
              <div><b>${esc(t.month)}</b><i>${keys.length ? kword : 'من غير تفصيل مهارات'}</i></div>
              <div class="tstscore"><b>${ar(t.score)}</b><span>من ١٠</span><span class="tstcar${open ? ' open' : ''}">${ICON.chev}</span></div>
            </a>${open ? `<div class="tstskills">${keys.map(i => `<div class="row"><span>${esc(SKILLS[Number(i)] || ('مهارة ' + ar(Number(i) + 1)))}</span><b>${ar(sc[i])} من ١٠</b></div>`).join('') || `<div class="tiny muted">الاختبار ده متسجل بالنتيجة بس من غير تفصيل مهارات</div>`}</div>` : ''}</div>`;
        }).join('') : `<div class="tiny muted">الكابتن لسه ما سجّلش نتيجة</div>`}</div>
      <a class="card rowcard" style="margin-top:11px" data-act="childtable" data-id="${k.id}">
        <div><b>جدول الأسبوع</b><span>مجموعة ${ar(g.id)} · ${ar(occupancy(g))} مشتركين</span><span>${groupDaysText(g)} · ${HL[g.hour]}</span></div>${ICON.chev}</a>
      ${(() => {
        const pend = S.requests.find(r => r.kind === 'change' && r.status === 'sent' && String(r.child_id) === String(k.id));
        const tg = pend ? byId(S.groups, pend.group_id) : null;
        return pend
          ? `<div class="card" style="margin-top:11px"><div class="card-t"><h2>طلب تغيير مواعيد</h2><span class="tag wait">مستني موافقة الكابتن</span></div>
              <div class="row"><span>المطلوب</span><b>مجموعة ${ar(pend.group_id)} · ${tg ? groupDaysText(tg) : ''} · ${HL[pend.hour]}</b></div>
              <div class="tiny muted">المواعيد هتتغير بعد ما الكابتن يوافق.</div></div>`
          : `<a class="btn line wide" style="margin-top:11px" data-act="mchange" data-id="${k.id}">اطلب تغيير المواعيد</a>`;
      })()}
      <div class="card" style="margin-top:11px"><div class="row"><span>الاشتراك</span><b>${ar(priceOf(g.size, planOf(k)))} ج.م · ${planWord(planOf(k))}</b></div>
        <div class="row"><span>حصص الاشتراك</span><b>${ar(usedSessions(k.id))} من ${ar(k.sub_total || 12)} · فاضل ${ar(Math.max(0, (k.sub_total || 12) - usedSessions(k.id)))}</b></div>
        <div class="tiny muted" style="text-align:left">الاشتراك للطفل · الحصص الباقية بتكمل على المواعيد الجديدة</div>
        ${S.requests.find(r => r.kind === 'renew' && r.status === 'sent' && String(r.child_id) === String(k.id))
          ? `<div class="tag wait" style="margin-top:9px">طلب تجديد مستني موافقة الكابتن</div>`
          : `<button class="btn aqua wide" style="margin-top:9px" data-act="renew" data-id="${k.id}">جدّد الاشتراك</button>`}</div>`;
  }
  return `<div class="screen">${navbar(esc(k.name), (k.age ? ar(k.age) + ' سنين' : 'السن مش متسجل') + (g ? ' · مجموعة ' + ar(g.id) : ''))}
    <div class="pad" style="padding-top:12px;display:flex;align-items:center;gap:12px">
      ${avatar('child', k.id, initials(k.name), 64)}
      <div style="min-width:0">
        <button class="btn line small" data-act="set-kid-photo" data-id="${k.id}">${PHOTO_CACHE['child:' + k.id] ? 'غيّر صورة الطفل' : 'حط صورة للطفل'}</button>
        <div class="hint" style="margin-top:6px">صورة ${esc(k.name)} هتظهر لك انت وللكابتن بس، ومش هتظهر لأي ولي أمر تاني. ومتقدرش تحمّلها.</div>
      </div>
    </div>
    <div class="pad" style="padding-top:14px">${body}
      <div class="card agecard" style="margin-top:11px"><div class="agerow">
        <div class="l">سن الطفل<span>اكتب السن بالأرقام</span></div>
        <div class="agein"><input class="ageinput" inputmode="numeric" data-act="age" data-id="${k.id}" value="${k.age ? ar(k.age) : ''}" placeholder="—" /><i>سنة</i></div>
      </div></div>
    </div>${tabbar('children')}</div>`;
};

function weekGrid(opts) {
  const byCell = {};
  S.groups.forEach(g => (g.days || []).forEach(d => { byCell[d + '-' + g.hour] = g; }));
  let html = `<div class="weekhead"><h2>جدول الأسبوع</h2><span>من ٢ لـ ٦ م</span></div><div class="week">`;
  const GD = ['sat','mon','wed','sun','tue','thu'].map(k => DAYS.find(d => d[0] === k));
  html += `<div class="wk-h"></div>` + GD.slice(0,3).map(d => `<div class="wk-h">${d[1]}</div>`).join('') + `<div class="wk-h gap"></div>` + GD.slice(3).map(d => `<div class="wk-h">${d[1]}</div>`).join('');
  HOURS.forEach(h => {
    html += `<div class="wk-t">${HL[h]}</div>`;
    GD.forEach((d, i) => {
      if (i === 3) html += `<div class="gap"></div>`;
      const g = byCell[d[0] + '-' + h];
      const occ = g ? occupancy(g) : 0;
      const full = g && occ >= g.size;
      if (opts.mode === 'view') {
        const mine = opts.mine && opts.mine.indexOf(d[0] + '-' + h) >= 0;
        html += `<div class="cell ${mine ? 'grp sel' : g ? (full ? 'full lock' : 'grp lock') : 'new lock'}">${mine ? 'حصته' : g ? (full ? 'كامل' : 'متاح') : 'جديد'}<span class="cn">${mine ? 'مجموعة ' + ar(g.id) : g ? ar(occ) + '/' + ar(g.size) : ''}</span></div>`;
      } else {
        const chosen = opts.sel && opts.sel.hour === h && opts.sel.days.indexOf(d[0]) >= 0;
        const cellGroups = S.groups.filter(x => (x.days || []).indexOf(d[0]) >= 0 && x.hour === h);
        const cellRoom = cellGroups.length ? Math.min.apply(null, cellGroups.map(x => x.size - occupancy(x))) : 5;
        const noSeats = opts.minSeats ? cellRoom < opts.minSeats : false;
        const dead = full || noSeats;
        const label = chosen ? 'مختار' : dead ? (full ? 'كامل' : 'مش فاضي') : g ? 'متاح' : 'جديد';
        html += `<div class="cell ${chosen ? 'grp sel' : full ? 'full lock' : noSeats ? 'noseat' : g ? 'grp' : 'new'}" ${dead ? '' : `data-pick="${d[0]}:${h}"`}>${label}<span class="cn">${g ? ar(occ) + '/' + ar(g.size) : ''}</span></div>`;
      }
    });
  });
  html += `</div><div class="lgrow"><div class="lgc a"><i></i>متاح</div><div class="lgc b"><i></i>كامل</div><div class="lgc c"><i></i>جديد</div></div>`;
  return html;
}

V.mchange = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.children();
  const cur = k.group_id ? byId(S.groups, k.group_id) : null;
  const sel = S.route.p.sel ? byId(S.groups, S.route.p.sel) : null;
  const plan = S.route.p.plan || planOf(k);
  if (sel) {
    const priceNote = `<div class="row"><span>الاشتراك</span><b>${ar(priceOf(sel.size, plan))} ج.م${cur && priceOf(cur.size, plan) !== priceOf(sel.size, plan) ? ' بدل ' + ar(priceOf(cur.size, plan)) : ''}</b></div>`
      + `<div class="row"><span>نوع الاشتراك</span><b>${planWord(plan)} · ${ar(planSessions(plan))} حصة</b></div>`;
    return `<div class="screen">${navbar('تغيير مواعيد ' + k.name, 'محتاج موافقة الكابتن')}
      <div class="pad" style="padding-top:13px">
        <div class="card">
          <div class="row"><span>من</span><b>${cur ? 'مجموعة ' + ar(cur.id) + ' · ' + groupDaysText(cur) + ' · ' + HL[cur.hour] : 'من غير مجموعة'}</b></div>
          <div class="row"><span>لـ</span><b>مجموعة ${ar(sel.id)} · ${groupDaysText(sel)} · ${HL[sel.hour]}</b></div>
          ${priceNote}
          <div class="tiny muted" style="margin-top:8px">الطلب بيروح للكابتن، والمواعيد مش هتتغير غير لما يوافق.</div>
        </div>
        <button class="btn aqua wide" style="margin-top:12px" data-act="mchsend" data-id="${k.id}" data-gid="${sel.id}">ابعت الطلب للكابتن</button>
        <a class="btn line wide" style="margin-top:9px" data-act="mchange" data-id="${k.id}">اختار ميعاد تاني</a>
      </div></div>`;
  }
  const opts = S.groups.filter(g => g.id !== (k.group_id || 0)).map(g => ({ g, free: g.size - occupancy(g) }));
  return `<div class="screen">${navbar('تغيير مواعيد ' + k.name, cur ? 'دلوقتي: ' + groupDaysText(cur) + ' · ' + HL[cur.hour] : 'اختار المجموعة')}
    <div class="pad" style="padding-top:13px">
      ${planSwitch(plan)}
      ${opts.filter(o => o.free > 0).map(o => `<a class="card rowcard" style="margin-bottom:9px" data-act="mchpick" data-id="${k.id}" data-gid="${o.g.id}">
        <div><b>مجموعة ${ar(o.g.id)}</b><span>${o.g.size === 1 ? 'فرد واحد' : o.g.size === 2 ? 'فردين' : ar(o.g.size) + ' أفراد'} · ${groupDaysText(o.g)} · ${HL[o.g.hour]}</span><span>${ar(priceOf(o.g.size, plan))} ج.م · متاح ${ar(o.free)}</span></div>${ICON.chev}</a>`).join('')
        || `<div class="card empty"><b>مفيش مواعيد فاضية</b><span>كل المجموعات التانية مليانة</span></div>`}
    </div></div>`;
};

V.childtable = () => {
  const k = byId(S.children, S.route.p.id);
  const g = k && k.group_id ? byId(S.groups, k.group_id) : null;
  if (!k || !g) return V.children();
  return `<div class="screen">${navbar('جدول ' + esc(k.name), 'مجموعة ' + ar(g.id) + ' · ' + groupDaysText(g) + ' · ' + HL[g.hour])}
    <div class="pad" style="padding-top:12px;padding-inline:12px">
      ${weekGrid({ mode:'view', mine: g.days.map(d => d + '-' + g.hour) })}
      <div class="chosen" style="margin-top:9px"><div class="bar"></div><div class="picks">
        <div class="phead"><div class="l">المواعيد اللي بتحضرها</div><div class="cnt">${ar(g.days.length)} حصص</div></div>
        <b>${g.days.map(d => (DAYS.find(x => x[0] === d) || ['', d])[1] + ' ' + HL[g.hour]).join(' · ')}</b></div></div>
    </div>${tabbar('children')}</div>`;
};

V.booking = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.children();
  const sel = S.route.p.sel || { hour:null, days:[] };
  const ready = sel.days.length === 3;
  return `<div class="screen">${navbar('اختار المواعيد', SNAME[S.route.p.size || 3] + ' · ' + esc(k.name))}
    <div class="pad" style="padding-top:12px;padding-inline:14px">
      ${weekGrid({ mode:'pick', sel })}
      <div class="chosen" style="margin-top:9px"><div class="bar"></div><div class="picks">
        <div class="phead"><div class="l">المواعيد اللي اخترتها</div><div class="cnt">${ar(sel.days.length)} من ٣</div></div>
        <b>${sel.days.length ? sel.days.map(d => (DAYS.find(x => x[0] === d) || ['', d])[1] + ' ' + HL[sel.hour]).join(' · ') : 'اختار ٣ أيام على نفس الساعة'}</b></div></div>
      <button class="btn aqua wide" style="margin-top:10px" ${ready ? '' : 'disabled'} data-act="to-group-days" data-id="${k.id}">شوف المجموعة</button>
    </div></div>`;
};

V.choose = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.children();
  const size = S.route.p.size || 3;
  const plan = S.route.p.plan || planOf(k);
  let rows = '';
  const totWord = {2:'لاتنين',3:'لتلاتة',4:'لأربعة',5:'لخمسة'};
  [1,2,3,4,5].forEach(sz => {
    rows += `<div class="opt ${size === sz ? 'on' : ''}" data-size="${sz}">
      <div class="ic">${ar(sz)}</div>
      <div><b>${SNAME[sz]}</b><span>${SDESC[sz]}</span></div>
      <div class="price"><b>${ar(priceOf(sz, plan))}</b><span>ج.م للطفل</span>${sz > 1 ? `<span class="tt">${ar(priceOf(sz, plan) * sz)} ${totWord[sz]}</span>` : ''}</div>
      <div class="radio"><i></i></div>
    </div>`;
  });
  return `<div class="screen">${navbar('أسعار الاشتراك','اختار نوع المجموعة')}
    <div class="pad" style="padding-top:12px">
      ${planSwitch(plan)}
      ${rows}
      <div class="card" style="margin-top:12px">
        <div class="row"><span>نوع الاشتراك</span><b>${planWord(plan)} · ${ar(planSessions(plan))} حصة</b></div>
        <div class="row"><span>سعر الاشتراك للطفل</span><b>${ar(priceOf(size, plan))} ج.م</b></div>
        <div class="row"><span>الإجمالي للطفل</span><b>${ar(priceOf(size, plan))} ج.م</b></div>
      </div>
      <button class="btn aqua wide" style="margin-top:12px" data-act="to-days" data-id="${k.id}">كمّل واختار المواعيد</button>
    </div></div>`;
};

V.group = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.children();
  const { days, hour, size } = S.route.p;
  const plan = S.route.p.plan || 'full';
  const g = findGroup(days, hour, size);
  const names = g ? (g.seed_names || []) : [];
  const occ = g ? occupancy(g) : 0;
  const gid = g ? g.id : 'جديدة';
  return `<div class="screen">${navbar('المجموعة','تفاصيل المكان قبل الحجز')}
    <div class="pad" style="padding-top:12px">
      <div class="hero"><div class="hero-in">
        <div class="hero-k">${g && occ >= g.size ? 'كامل' : 'متاح'}</div>
        <h1>مجموعة ${typeof gid === 'number' ? ar(gid) : gid}</h1>
        <div class="hero-s">${days.map(d => (DAYS.find(x => x[0] === d) || ['', d])[1]).join(' و')} · ${HL[hour]} · الحصة ساعة</div></div></div>
      <div class="card" style="margin-top:11px">
        <div class="card-t"><h2>${cnt(occ, 'طفل واحد', 'طفلين', ar(occ) + ' أطفال')} من ${ar(size)}</h2><span class="tiny muted">${occ >= size ? 'كامل' : 'فاضل ' + ar(size - occ)}</span></div>
        ${names.map(n => `<div class="row"><span>${esc(n)}</span><b>مشترك</b></div>`).join('')}
        ${occ > names.length ? `<div class="row"><span>${cnt(occ - names.length, 'مشترك واحد', 'مشتركين', ar(occ - names.length) + ' مشتركين')} في المجموعة</span><b>مشترك</b></div>` : ''}
        ${occ === 0 ? `<div class="tiny muted">مفيش مشتركين لسه</div>` : ''}
      </div>
      <div class="card" style="margin-top:11px">
        <div class="row"><span>نوع الاشتراك</span><b>${planWord(plan)} · ${ar(planSessions(plan))} حصة</b></div>
        <div class="row"><span>سعر الاشتراك للطفل</span><b>${ar(priceOf(size, plan))} ج.م</b></div>
        <div class="row"><span>الإجمالي للطفل</span><b>${ar(priceOf(size, plan))} ج.م</b></div>
      </div>
      <button class="btn aqua wide" style="margin-top:12px" ${g && occ >= size ? 'disabled' : ''} data-act="to-payment" data-id="${k.id}">احجز في المجموعة دي</button>
    </div></div>`;
};

const PAYMETHODS = [
  { k:'cash', label:'كاش', desc:'الكابتن بيستلمه منك في أول حصة',
    ic:'<div class="ic"><svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg></div>' },
  { k:'vodafone', label:'فودافون كاش', desc:'بتحوّل من محفظة فودافون كاش', img:'logos/vodafone-icon.png' },
  { k:'etisalat', label:'اتصالات كاش', desc:'بتحوّل من محفظة اتصالات', img:'logos/etisalat-icon.png' },
  { k:'instapay', label:'إنستاباي', desc:'بتحوّل على رقم الكابتن على إنستاباي', img:'logos/instapay-icon.png' }
];
function visMethods() {
  return PAYMETHODS.filter(m => {
    const r = (S.payMethods || []).find(x => x.kind === m.k);
    if (r && r.hidden) return false;
    if (m.k === 'cash') return true;
    return payNums(m.k).length > 0;
  });
}
function payRow(m, method) {
  return `<div class="pm ${method === m.k ? 'on' : ''}" data-method="${m.k}">
      ${m.img ? `<img class="mark" src="${m.img}" alt="${m.label}">` : m.ic}
      <div><b>${m.label}</b><span>${m.desc}</span></div>
      <div class="radio"><i></i></div></div>`;
}

V.payment = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.children();
  const { days, hour, size } = S.route.p;
  let method = S.route.p.method || 'instapay';
  const _vis = visMethods();
  if (_vis.length && !_vis.some(m => m.k === method)) method = _vis[0].k;
  const others = S.children.filter(c => c.id !== k.id && c.status === 'none');
  const both = S.route.p.both && others.length > 0;
  const plans = S.route.p.plans || {};
  const kidsB = both ? [k].concat(others) : [k];
  const planOfKid = (kid) => plans[kid.id] || (kid.id === k.id ? (S.route.p.plan || planOf(kid)) : planOf(kid));
  const plan = planOfKid(k);
  const amount = kidsB.reduce((a, kid) => a + priceOf(size, planOfKid(kid)), 0);
  const METHODS = visMethods();
  const mrow = (m) => payRow(m, method);
  return `<div class="screen">${navbar('الدفع','اختار طريقة الدفع')}
    <div class="pad" style="padding-top:13px">
      <div class="who"><div class="h">بتدفع لمين؟</div>
        <div class="wr ${both ? '' : 'on'}" data-both="0"><div><b>${esc(k.name)} لوحده</b><span>${days.map(d => (DAYS.find(x => x[0] === d) || ['', d])[1]).join(' و')} · ${HL[hour]}</span></div><div class="amt">${ar(priceOf(size, plan))}<i>ج.م</i></div><div class="radio"><i></i></div></div>
        ${others.length ? `<div class="wr ${both ? 'on' : ''}" data-both="1"><div><b>${others.length === 1 ? 'الاتنين مع بعض' : 'كل أطفالك مع بعض'}</b><span>${esc([k].concat(others).map(x => x.name).join(' و'))}</span></div><div class="amt">${ar(priceOf(size, plan) + others.reduce((a, kid) => a + priceOf(size, planOfKid(kid)), 0))}<i>ج.م</i></div><div class="radio"><i></i></div></div>` : ''}
      </div>
      ${both ? others.map(kid => `<div class="card" style="margin-top:11px"><div class="card-t"><h2>نوع اشتراك ${esc(kid.name)}</h2></div>
        <div class="planpick" style="margin:0">
          <button class="plbtn ${planOfKid(kid) === 'full' ? 'on' : ''}" data-act="set-kplan" data-cid="${kid.id}" data-v="full">اشتراك كامل · ١٢ حصة</button>
          <button class="plbtn ${planOfKid(kid) === 'half' ? 'on' : ''}" data-act="set-kplan" data-cid="${kid.id}" data-v="half">نص اشتراك · ٦ حصص</button>
        </div></div>`).join('') : ''}
      <div class="who"><div class="h">هتدفع إزاي؟</div>${METHODS.length ? METHODS.map(mrow).join('') : `<div class="tiny muted" style="padding:8px 2px;line-height:1.7">الكابتن لسه محددش طرق الدفع. كلّمه وهو هيظبطها، وبعدها تقدر تحجز.</div>`}</div>
      ${METHODS.length ? numPicker(method) : ''}
      <div class="card" style="margin-top:11px">
        <div class="row"><span>نوع الاشتراك</span><b>${planWord(plan)} · ${ar(planSessions(plan))} حصة</b></div>
        ${both ? kidsB.map(kid => `<div class="row"><span>${esc(kid.name)}</span><b>${planWord(planOfKid(kid))} · ${ar(priceOf(size, planOfKid(kid)))} ج.م</b></div>`).join('') : ''}
        <div class="row"><span>الطريقة</span><b>${METHODS.length ? PAY_LABEL[method] : '—'}</b></div>
        <div class="row"><span>المبلغ</span><b>${ar(amount)} ج.م</b></div>
      </div>
      <button class="btn aqua wide" style="margin-top:12px" data-act="to-transfer" data-id="${k.id}" ${METHODS.length ? '' : 'disabled'}>كمّل</button>
    </div></div>`;
};

V.transfer = () => {
  const k = byId(S.children, S.route.p.id);
  if (!k) return V.children();
  const { days, hour, size, method, both } = S.route.p;
  const othersT = S.children.filter(c => c.id !== k.id && c.status === 'none');
  const kidsT = (both && othersT.length) ? [k].concat(othersT) : [k];
  const plansT = S.route.p.plans || {};
  const planOfT = (kid) => plansT[kid.id] || (kid.id === k.id ? (S.route.p.plan || planOf(kid)) : planOf(kid));
  const plan = planOfT(k);
  const amount = kidsT.reduce((a, kid) => a + priceOf(size, planOfT(kid)), 0);
  const namesT = kidsT.map(x => x.name).join(' و');
  const nums = payNums(method); const num = chosenNum(method);
  const sub = method === 'cash' ? 'هتدفع للكابتن' : (num ? 'حوّل المبلغ على الرقم ده' : 'حوّل المبلغ من محفظتك');
  return `<div class="screen">${navbar(PAY_LABEL[method], sub)}
    <div class="pad" style="padding-top:12px">
      ${nums.length ? `<div class="hero"><div class="hero-in"><div class="hero-k">رقم ${PAY_LABEL[method]}</div>
        <h1 style="letter-spacing:1px">${num}</h1>
        <div class="hero-s">انسخه وحوّل عليه</div></div></div>` : ''}
      <div class="card" style="margin-top:11px">
        <div class="row"><span>المبلغ</span><b>${ar(amount)} ج.م</b></div>
        <div class="row"><span>${kidsT.length > 1 ? 'الأطفال' : 'الطفل'}</span><b>${esc(namesT)}</b></div>
        <div class="row"><span>الموعد</span><b>${days.map(d => (DAYS.find(x => x[0] === d) || ['', d])[1]).join(' و')} · ${HL[hour]}</b></div>
        <div class="row"><span>نوع الاشتراك</span><b>${kidsT.length > 1 ? kidsT.map(x => esc(x.name) + ' ' + planWord(planOfT(x))).join(' · ') : planWord(plan) + ' · ' + ar(planSessions(plan)) + ' حصة'}</b></div>
        <div class="row"><span>الطريقة</span><b>${PAY_LABEL[method]}</b></div>
      </div>
      ${method === 'instapay' && payLink('instapay') ? `<a class="btn aqua wide" style="margin-top:12px" href="${esc(payLink('instapay'))}" target="_blank" rel="noopener">افتح إنستاباي وحوّل</a>` : ''}
      ${method === 'vodafone' && ussdHref(num, amount) ? `<a class="btn aqua wide" style="margin-top:12px" href="${ussdHref(num, amount)}">افتح فودافون كاش واتصل بالكود</a>` : ''}
      ${method === 'etisalat' && num ? `<a class="btn aqua wide" style="margin-top:12px" href="tel:*777*1%23">افتح اتصالات كاش واتصل بالكود</a>` : ''}
      ${method !== 'cash' && num ? `<button class="btn line wide" style="margin-top:9px" data-act="copy-num" data-num="${esc(num)}">انسخ الرقم</button>` : ''}
      ${S.route.p.err ? `<div class="err">${esc(S.route.p.err)}</div>` : ''}
      <button class="btn aqua wide" style="margin-top:12px" data-act="send-request" data-id="${k.id}">ابعت الطلب للكابتن</button>
    </div></div>`;
};

V.prices = () => `<div class="screen"><div class="navbar"><div><h1>الأسعار والمجموعات</h1><div class="sub">كل حاجة واضحة قبل ما تحجز</div></div></div>
  ${S.session ? syncRow() : ''}
  <div class="pad" style="padding-top:12px">
    <div class="ladder">
      <div class="lr" style="background:none;border:0;padding-bottom:2px"><div class="ln"><span class="tiny muted">اشتراك كامل · ١٢ حصة</span></div></div>
      ${[1,2,3,4,5].map(s => `<div class="lr"><div class="ln"><span>${SNAME[s]}</span></div><div class="lp"><b>${ar(priceOf(s,'full'))}<i>ج.م</i></b><span class="per">للطفل</span></div></div>`).join('')}
      <div class="lr" style="background:none;border:0;padding:6px 0 2px"><div class="ln"><span class="tiny muted">نص اشتراك · ٦ حصص</span></div></div>
      ${[1,2,3,4,5].map(s => `<div class="lr"><div class="ln"><span>${SNAME[s]}</span></div><div class="lp"><b>${ar(priceOf(s,'half'))}<i>ج.م</i></b><span class="per">للطفل</span></div></div>`).join('')}
    </div>
    ${!S.session ? `<div class="card" style="margin-top:14px"><b>سجّل دخول عشان تحجز</b><span style="display:block;margin-top:7px;line-height:1.8">الأسعار اللي فوق زي ما هي. المجموعات المتاحة والحجز بيظهروا بعد ما تدخل بحسابك.</span><a class="btn aqua wide" style="margin-top:12px" data-go="login">دخول</a><a class="btn line wide" style="margin-top:9px" data-go="register">سجّل حساب جديد</a></div>` : `
    <div class="sec"><h2>المجموعات</h2><span>${cnt(S.groups.length, 'مجموعة واحدة', 'مجموعتين', ar(S.groups.length) + ' مجموعات')}</span></div>
    <div class="sect"><b>متاح</b><i></i></div>
    ${S.groups.filter(g => occupancy(g) < g.size).map(g => `<a class="g" data-act="to-group-from-list" data-gid="${g.id}">
      <div class="ic">${ar(g.id)}</div><div><b>مجموعة ${ar(g.id)} <span class="tag ok">متاح</span></b><span>${g.size === 1 ? 'فرد واحد' : g.size === 2 ? 'فردين' : ar(g.size) + ' أفراد'} · ${groupDaysText(g)} · ${HL[g.hour]}</span></div>
      <div class="end"><div class="n">${ar(occupancy(g))}/${ar(g.size)}</div><div class="t">${occupancy(g) === 1 ? 'مشترك' : 'مشتركين'}</div></div></a>`).join('')}
    <div class="sect"><b>كامل</b><i></i></div>
    ${S.groups.filter(g => occupancy(g) >= g.size).map(g => `<a class="g new" data-act="to-group-from-list" data-gid="${g.id}">
      <div class="ic">${ar(g.id)}</div><div class="one"><b>مجموعة ${ar(g.id)}</b><span>${groupDaysText(g)} · ${HL[g.hour]}</span></div>
      <div class="end"><span class="tag new">كامل</span></div></a>`).join('') || `<div class="tiny muted" style="padding:6px 2px">مفيش</div>`}`}
  </div>${tabbar('prices')}</div>`;

V.account = () => {
  if (!S.session || !S.me) return V.login();
  const kids = S.children;
  return `<div class="screen"><div class="navbar"><div><h1>ولي الأمر</h1><div class="sub">بياناتك</div></div></div>
    ${syncRow()}
    <div class="pad" style="padding-top:14px">
      <div class="pwho">${avatar('captain', S.me.id, initials(S.me.name), 48)}<div><b>${esc(S.me.name)}</b><span>ولي أمر ${kids.map(k => esc(k.name)).join(' و')}</span></div></div>
      <button class="btn line wide" style="margin-top:10px" data-act="set-my-photo">${PHOTO_CACHE['captain:' + S.me.id] ? 'غيّر صورتي' : 'حط صورة ليا'}</button>
      <div class="hint" style="margin-top:6px">الصورة دي هتظهر لك انت وللكابتن بس، ومش هتظهر لأي ولي أمر تاني. ومتقدرش تحمّلها.</div>
      <div class="card" style="margin-top:11px">
        <div class="kv"><span>الاسم</span><b>${esc(S.me.name)}</b></div>
        <div class="kv"><span>الموبايل</span><b>${esc(S.me.mobile)}</b></div>
        <div class="kv"><span>الباسورد</span><b class="pw">••••••</b></div>
        <div class="kv"><span>عدد الأطفال</span><b>${ar(kids.length)}</b></div>
      </div>
      ${S.isCap ? `<a class="btn aqua wide" style="margin-top:14px" href="captain.html">لوحة الكابتن</a>` : ''}
      <a class="btn ${S.isCap ? 'line' : 'aqua'} wide" style="margin-top:${S.isCap ? 9 : 14}px" data-go="edit">عدّل بياناتي</a>
      <a class="btn line wide" style="margin-top:9px" data-act="logout">تسجيل الخروج</a>
    </div>${tabbar('account')}</div>`;
};

V.edit = () => {
  const f = S.form;
  return `<div class="screen">${navbar('تعديل بياناتي','اسمك ورقمك والباسورد')}
    <div class="pad" style="padding-top:14px">
      <div class="field"><label>الاسم</label><input class="input" data-f="name" value="${esc(f.name !== undefined ? f.name : (S.me ? S.me.name : ''))}" /></div>
      <div class="field"><label>رقم الموبايل</label><input class="input" inputmode="tel" data-f="mobile" value="${esc(f.mobile !== undefined ? f.mobile : (S.me ? S.me.mobile : ''))}" /></div>
      ${f.err ? `<div class="err">${esc(f.err)}</div>` : ''}
      <button class="btn aqua wide" style="margin-top:10px" data-act="do-edit">حفظ التعديل</button>
    </div></div>`;
};

/* ============ حجز أكتر من طفل مع بعض ============ */
function slotGroups(days, hour) {
  return S.groups.filter(g => g.hour === hour && (g.days || []).length === days.length &&
    days.every(d => (g.days || []).indexOf(d) >= 0));
}
function slotRoom(days, hour) {
  const gs = slotGroups(days, hour);
  return gs.length ? Math.min.apply(null, gs.map(g => g.size - occupancy(g))) : 5;
}
function mInfo(p) {
  const days = p.days || [], hour = p.hour;
  const kids = (p.kids || []).map(id => byId(S.children, id)).filter(Boolean);
  const n = kids.length;
  const size = Math.min(5, Math.max(1, n));
  const g = (n && days.length === 3) ? findGroup(days, hour, size) : null;
  const occ = g ? occupancy(g) : 0;
  const room = days.length === 3 ? slotRoom(days, hour) : 5;
  const plans = {};
  kids.forEach(k => { plans[k.id] = (p.plans && p.plans[k.id]) || planOf(k); });
  const amount = kids.reduce((a, k) => a + priceOf(size, plans[k.id]), 0);
  return { days, hour, kids, n, size, g, occ, room, amount, plans, plan: p.plan || 'full', fit: n > 0 && n <= 5 && days.length === 3 && room >= n };
}

V.mbook = () => {
  if (!S.session) return V.login();
  const p = S.route.p, i = mInfo(p);
  const sel = p.sel || { hour:null, days:[] };
  const ready = sel.days.length === 3;
  const mi = mInfo({ days: sel.days, hour: sel.hour, kids: p.kids });
  const okSel = ready && mi.fit;
  return `<div class="screen">${navbar('المواعيد','خطوة ٢ من ٣ · ' + ar(i.n) + ' أطفال')}
    <div class="pad" style="padding-top:12px;padding-inline:14px">
      ${weekGrid({ mode:'pick', sel, minSeats: i.n })}
      <div class="chosen" style="margin-top:9px"><div class="bar"></div><div class="picks">
        <div class="phead"><div class="l">المواعيد اللي اخترتها</div><div class="cnt">${ar(sel.days.length)} من ٣</div></div>
        <b>${sel.days.length ? sel.days.map(d => (DAYS.find(x => x[0] === d) || ['', d])[1] + ' ' + HL[sel.hour]).join(' · ') : 'اختار ٣ أيام على نفس الساعة'}</b></div></div>
      ${ready && !okSel ? `<div class="err">الموعد ده مفيهوش ${ar(i.n)} أماكن فاضية — اختار مواعيد تانية</div>` : ''}
      <button class="btn aqua wide" style="margin-top:10px" ${okSel ? '' : 'disabled'} data-act="m-to-pay">كمّل للدفع</button>
    </div></div>`;
};

V.mkids = () => {
  if (!S.session) return V.login();
  const p = S.route.p, i = mInfo(p);
  const picked = p.kids || [];
  const rows = S.children.map(k => {
    const free = k.status === 'none';
    const on = free && picked.indexOf(k.id) >= 0;
    return `<div class="mk${on ? ' on' : ''}${free ? '' : ' off'}"${free ? ` data-mkid="${k.id}"` : ''}>
      <div class="av">${esc(initials(k.name))}</div>
      <div class="mkb"><b>${esc(k.name)}</b><span>${free ? (k.age ? 'سن ' + ar(k.age) : 'السن مش متسجل') : esc(childLine(k))}</span></div>
      <div class="cb">${on ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : ''}</div>
    </div>`;
  }).join('');
  return `<div class="screen">${navbar('اختار الأطفال','خطوة ١ من ٣ · مين هيحجز؟')}
    <div class="pad" style="padding-top:13px">
      <div class="mklist">${rows}</div>
      ${i.n ? `<div class="card" style="margin-top:11px"><div class="card-t"><h2>نوع الاشتراك لكل طفل</h2></div>
        ${i.kids.map(k => `<div class="kplanrow"><span>${esc(k.name)}</span>
          <div class="planpick" style="margin:0;flex:1;max-width:190px">
            <button class="plbtn ${i.plans[k.id] === 'full' ? 'on' : ''}" data-act="set-kplan" data-cid="${k.id}" data-v="full">كامل · ١٢</button>
            <button class="plbtn ${i.plans[k.id] === 'half' ? 'on' : ''}" data-act="set-kplan" data-cid="${k.id}" data-v="half">نص · ٦</button>
          </div></div>`).join('')}
      </div>` : ''}
      <div class="card" style="margin-top:11px">
        <div class="row"><span>الأطفال المختارين</span><b>${ar(i.n)}</b></div>
        ${i.n ? `<div class="row"><span>المجموعة</span><b>${SNAME[i.size]}</b></div>
        ${i.kids.map(k => `<div class="row"><span>${esc(k.name)}</span><b>${planWord(i.plans[k.id])} · ${ar(priceOf(i.size, i.plans[k.id]))} ج.م</b></div>`).join('')}
        <div class="row"><span>الإجمالي</span><b>${ar(i.amount)} ج.م</b></div>` : ''}
      </div>
      <button class="btn aqua wide" style="margin-top:12px" ${i.n ? '' : 'disabled'} data-act="m-to-slots">اختار المواعيد</button>
    </div></div>`;
};

V.mpay = () => {
  if (!S.session) return V.login();
  const p = S.route.p, i = mInfo(p);
  const method = p.method || 'instapay';
  const daysTxt = i.days.map(d => (DAYS.find(x => x[0] === d) || ['', d])[1]).join(' و');
  return `<div class="screen">${navbar('الدفع','خطوة ٣ من ٣ · طريقة الدفع')}
    <div class="pad" style="padding-top:13px">
      <div class="card">
        <div class="row"><span>الأطفال</span><b>${i.kids.map(k => esc(k.name)).join(' و ')}</b></div>
        <div class="row"><span>الموعد</span><b>${daysTxt} · ${HL[i.hour]}</b></div>
        <div class="row"><span>المجموعة</span><b>${SNAME[i.size]}</b></div>
        ${i.kids.map(k => `<div class="row"><span>${esc(k.name)}</span><b>${planWord(i.plans[k.id])} · ${ar(priceOf(i.size, i.plans[k.id]))} ج.م</b></div>`).join('')}
        <div class="row"><span>الإجمالي</span><b>${ar(i.amount)} ج.م</b></div>
      </div>
      <div class="who" style="margin-top:11px"><div class="h">هتدفع إزاي؟</div>${visMethods().length ? visMethods().map(m => payRow(m, method)).join('') : `<div class="tiny muted" style="padding:8px 2px;line-height:1.7">الكابتن لسه محددش طرق الدفع. كلّمه وهو هيظبطها، وبعدها تقدر تحجز.</div>`}</div>
      ${visMethods().length ? numPicker(method) : ''}
      <button class="btn aqua wide" style="margin-top:2px" data-act="m-to-transfer" ${visMethods().length ? '' : 'disabled'}>كمّل</button>
    </div></div>`;
};

V.mtransfer = () => {
  if (!S.session) return V.login();
  const p = S.route.p, i = mInfo(p);
  const method = p.method || 'instapay';
  const plan = i.plan;
  const nums = payNums(method); const num = chosenNum(method);
  const sub = method === 'cash' ? 'هتدفع للكابتن' : (num ? 'حوّل المبلغ على الرقم ده' : 'حوّل المبلغ من محفظتك');
  const daysTxt = i.days.map(d => (DAYS.find(x => x[0] === d) || ['', d])[1]).join(' و');
  return `<div class="screen">${navbar(PAY_LABEL[method], sub)}
    <div class="pad" style="padding-top:12px">
      ${nums.length ? `<div class="hero"><div class="hero-in"><div class="hero-k">رقم ${PAY_LABEL[method]}</div>
        <h1 style="letter-spacing:1px">${num}</h1>
        <div class="hero-s">انسخه وحوّل عليه</div></div></div>` : ''}
      <div class="card" style="margin-top:11px">
        <div class="row"><span>المبلغ</span><b>${ar(i.amount)} ج.م</b></div>
        <div class="row"><span>الأطفال</span><b>${i.kids.map(k => esc(k.name)).join(' و ')}</b></div>
        <div class="row"><span>الموعد</span><b>${daysTxt} · ${HL[i.hour]}</b></div>
        ${i.kids.map(k => `<div class="row"><span>${esc(k.name)}</span><b>${planWord(i.plans[k.id])} · ${ar(priceOf(i.size, i.plans[k.id]))} ج.م</b></div>`).join('')}
        <div class="row"><span>الطريقة</span><b>${PAY_LABEL[method]}</b></div>
      </div>
      ${p.err ? `<div class="err">${esc(p.err)}</div>` : ''}
      <button class="btn aqua wide" style="margin-top:12px" data-act="m-send">ابعت الطلب للكابتن</button>
    </div></div>`;
};

function render() {
  const el = document.getElementById('app');
  if (S.session && S.archived) {
    el.innerHTML = `<div class="screen"><div class="pad" style="padding-top:60px;text-align:center">
      <div style="font-size:17px;font-weight:800;margin-bottom:10px">حسابك موقوف مؤقتًا</div>
      <div style="font-size:12.5px;color:#5E7A80;line-height:1.9">بياناتك وأطفالك محفوظة زي ما هي. كلّم الكابتن عشان يرجّع الحساب.</div>
      <a class="btn line wide" style="margin-top:22px" data-act="logout">تسجيل الخروج</a>
    </div></div>`;
    window.scrollTo(0, 0);
    return;
  }
  if (S.session && !S.me) {
    el.innerHTML = V.resume();
    window.scrollTo(0, 0);
    return;
  }
  const v = V[S.route.n] || V.home;
  el.innerHTML = v();
  if (S.session && !el.querySelector('.tabbar')) {
    const TABOF = { home:'home', children:'children', child:'children', addchild:'children', group:'children', payment:'children', transfer:'children', mbook:'children', mkids:'children', mpay:'children', mtransfer:'children', prices:'prices', account:'account', edit:'account', login:'account', register:'account' };
    el.insertAdjacentHTML('beforeend', '<div style="height:78px"></div>' + tabbar(TABOF[S.route.n] || 'home'));
  }
  if (S.msg) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;bottom:78px;left:16px;right:16px;background:#04202E;color:#fff;padding:11px 14px;border-radius:12px;font-size:12.5px;font-weight:700;text-align:center;z-index:50';
    d.textContent = S.msg;
    el.appendChild(d);
  }
  window.scrollTo(0, 0);
}
function go(n, p) { S.stack.push({ n:S.route.n, p:S.route.p }); S.route = { n, p: p || {} }; S.form = {}; S.showPass = false; S.openTest = null; render(); }
function back() { const prev = S.stack.pop(); S.route = prev || { n:'home', p:{} }; render(); }

document.addEventListener('input', e => {
  const f = e.target.getAttribute('data-f');
  if (f) S.form[f] = e.target.value;
  if (f === 'count') {
    const raw = String(S.form.count || '').trim();
    const v = Math.max(0, Math.min(5, Number(unar(raw)) || 0));
    if (raw !== '' && v !== Number(unar(raw))) S.form.count = String(v);
    render();
    const el = document.querySelector('[data-f="count"]');
    if (el) { el.focus(); const end = el.value.length; try { el.setSelectionRange(end, end); } catch (_) {} }
  }
});
document.addEventListener('change', e => {
  const f = e.target.getAttribute('data-f');
  if (f === 'count') {
    const raw = String(e.target.value || '').trim();
    const v = Math.max(0, Math.min(5, Number(unar(raw)) || 0));
    S.form.count = raw === '' ? '' : String(v);
    render();
    return;
  }
  if (e.target.getAttribute('data-act') === 'age') {
    const id = e.target.getAttribute('data-id');
    const v = Number(unar(e.target.value)) || 0;
    if (v > 0 && v < 20) {
      api('/rest/v1/p_children?id=eq.' + id, { method:'PATCH', auth: token(), body:{ age: v } })
        .then(() => refresh()).then(render).catch(err => toast(err.message));
    }
    return;
  }
  const sk = e.target.getAttribute('data-skill');
  if (sk !== null && sk !== undefined) {
    S.route.p.scores = S.route.p.scores || {};
    S.route.p.scores[sk] = e.target.value;
    render();
  }
});
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-go],[data-act],[data-child],[data-mkid],[data-pick],[data-size],[data-method],[data-both]');
  if (!t) return;
  const act = t.getAttribute('data-act');
    if (act === 'view-photo') { openViewer(t.getAttribute('data-kind'), t.getAttribute('data-id')); return; }
  const goTo = t.getAttribute('data-go');
  const child = t.getAttribute('data-child');
  const pick = t.getAttribute('data-pick');
  const size = t.getAttribute('data-size');
  const method = t.getAttribute('data-method');
  const both = t.getAttribute('data-both');
  const mkid = t.getAttribute('data-mkid');
  try {
    if (act === 'toggle-pass') {
      S.showPass = !S.showPass;
      render();
      const el = document.querySelector('[data-f="pass"]');
      if (el) { el.focus(); const end = el.value.length; try { el.setSelectionRange(end, end); } catch (_) {} }
      return;
    }
    if (act === 'opentest') {
      const tid = t.getAttribute('data-id');
      S.openTest = S.openTest === tid ? null : tid;
      render();
      return;
    }
    if (goTo) { go(goTo); return; }
    if (child) { go('child', { id: child }); return; }
    if (mkid) {
      const kk = byId(S.children, mkid);
      if (!kk || kk.status !== 'none') return;
      const cur = (S.route.p.kids || []).slice();
      const at = cur.indexOf(mkid);
      if (at >= 0) cur.splice(at, 1);
      else { if (cur.length >= 5) { toast('أقصى ٥ أطفال في المجموعة'); return; } cur.push(mkid); }
      S.route.p.kids = cur; render(); return;
    }
    if (pick) {
      const [day, hour] = pick.split(':');
      const cur = S.route.p.sel || { hour:null, days:[] };
      const h = Number(hour);
      let next;
      if (cur.hour !== h) next = { hour:h, days:[day] };
      else {
        const has = cur.days.indexOf(day) >= 0;
        next = { hour:h, days: (has ? cur.days.filter(d => d !== day) : cur.days.concat(day)).slice(0,3) };
      }
      S.route.p.sel = next; render(); return;
    }
    if (size) { S.route.p.size = Number(size); render(); return; }
    if (method) { S.route.p.method = method; render(); return; }
    if (both !== null) { S.route.p.both = both === '1'; render(); return; }
    if (act === 'back') { back(); return; }
    if (act === 'book') { go('choose', { id: t.getAttribute('data-id') }); return; }
    if (act === 'to-days') { const r = S.route.p; go('booking', { id:r.id, size: r.size || 3, plan: r.plan || planOf(byId(S.children, r.id) || {}) }); return; }
    if (act === 'to-group-days') { const r = S.route.p; const sel = r.sel || { days:[], hour:null }; if (sel.days.length !== 3) return; go('group', { id:r.id, days: sel.days, hour: sel.hour, size: r.size || 3, plan: r.plan || planOf(byId(S.children, r.id) || {}) }); return; }
    if (act === 'childtable') { go('childtable', { id: t.getAttribute('data-id') }); return; }
    if (act === 'set-plan') { S.route.p.plan = t.getAttribute('data-v'); render(); return; }
    if (act === 'set-kplan') {
      S.route.p.plans = Object.assign({}, S.route.p.plans || {});
      S.route.p.plans[t.getAttribute('data-cid')] = t.getAttribute('data-v');
      render(); return;
    }
    if (act === 'mchange') { go('mchange', { id: t.getAttribute('data-id') }); return; }
    if (act === 'mchpick') { go('mchange', { id: t.getAttribute('data-id'), sel: t.getAttribute('data-gid'), plan: S.route.p.plan || 'full' }); return; }
    if (act === 'renew') {
      const kid = byId(S.children, t.getAttribute('data-id'));
      const g = kid && kid.group_id ? byId(S.groups, kid.group_id) : null;
      if (!kid || !g) { toast('الطفل لسه من غير مجموعة'); return; }
      try {
        await api('/rest/v1/p_requests', { method:'POST', auth: token(), body:[{
          child_id: kid.id, guardian_id: S.session.user.id, kind: 'renew',
          from_group_id: null, group_id: g.id,
          size: g.size, days: g.days, hour: g.hour, amount: priceOf(g.size, planOf(kid)),
          method: null, plan: planOf(kid), status: 'sent', pay_number: null
        }]});
        await refresh(); toast('طلب التجديد اتبعت للكابتن'); go('child', { id: kid.id });
      } catch (e) { toast(e && e.message ? e.message : 'الطلب مابعتفش'); }
      return;
    }
    if (act === 'mchsend') {
      const kid = byId(S.children, t.getAttribute('data-id'));
      const g = byId(S.groups, t.getAttribute('data-gid'));
      if (!kid || !g) return;
      if (occupancy(g) >= g.size) { toast('المجموعة دي اتملت — اختار ميعاد تاني'); return; }
      const plan = S.route.p.plan || planOf(kid);
      await api('/rest/v1/p_requests', { method:'POST', auth: token(), body:[{
        child_id: kid.id, guardian_id: S.session.user.id, kind: 'change',
        from_group_id: kid.group_id || null, group_id: g.id,
        size: g.size, days: g.days, hour: g.hour, amount: priceOf(g.size, plan), method: null, plan, status: 'sent', pay_number: null
      }]});
      await refresh(); toast('الطلب اتبعت للكابتن'); go('child', { id: kid.id }); return;
    }
    if (act === 'to-choose') { const p = S.route.p.sel; if (!p || p.days.length !== 3) return; go('choose', { id:t.getAttribute('data-id'), hour:p.hour, days:p.days, size:3 }); return; }
    if (act === 'to-group') { const r = S.route.p; go('group', { id:r.id, hour:r.hour, days:r.days, size:r.size || 3, plan:r.plan || planOf(byId(S.children, r.id) || {}) }); return; }
    if (act === 'to-payment') { const r = S.route.p; go('payment', { id:r.id, hour:r.hour, days:r.days, size:r.size || 3, plan:r.plan || planOf(byId(S.children, r.id) || {}) }); return; }
    if (act === 'cancel-req') {
      const cid = t.getAttribute('data-id');
      const rq = (S.requests || []).find(r => String(r.child_id) === String(cid) && r.status === 'sent');
      if (!rq) { toast('مفيش طلب مستني للطفل ده'); return; }
      try { await api('/rest/v1/rpc/p_cancel_request', { method:'POST', auth: token(), body:{ p_id: rq.id } }); await refresh(); toast('الطلب اتلغي'); go('child', { id: cid }); }
      catch (e) { toast(arErr(e && e.message)); }
      return;
    }
    if (act === 'set-my-photo') { pickPhoto('captain', S.me.id, 'سويم'); return; }
    if (act === 'set-kid-photo') { const kk = byId(S.children, t.getAttribute('data-id')); pickPhoto('child', t.getAttribute('data-id'), 'سويم · ' + (kk ? kk.name : '')); return; }
    if (act === 'copy-num') {
      const n = t.getAttribute('data-num');
      try { await navigator.clipboard.writeText(n); toast('اتنسخ'); }
      catch (e) { const ta = document.createElement('textarea'); ta.value = n; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('اتنسخ'); } catch (e2) { toast('انسخه بإيدك: ' + n); } ta.remove(); }
      return;
    }
    if (act === 'pick-num') { S.payNum = t.getAttribute('data-n'); S.payNumMethod = t.getAttribute('data-m'); render(); return; }
    if (act === 'to-transfer') { const r = S.route.p; go('transfer', { id:r.id, hour:r.hour, days:r.days, size:r.size || 3, plan:r.plan || planOf(byId(S.children, r.id) || {}), plans:r.plans || {}, method:r.method || 'instapay', both:!!r.both }); return; }
    if (act === 'to-group-from-list') { const gid = Number(t.getAttribute('data-gid')); const g = byId(S.groups, gid); if (g && S.children[0]) go('group', { id:S.children[0].id, hour:g.hour, days:g.days, size:g.size }); else go('login'); return; }
    if (act === 'mbook') { go('mkids', { kids: [], plans: {} }); return; }
    if (act === 'm-to-slots') { const r = S.route.p; if (!(r.kids || []).length) return; go('mbook', { kids:r.kids, plans:r.plans || {}, sel:{ hour:null, days:[] } }); return; }
    if (act === 'm-to-pay') { const r = S.route.p; const sel = r.sel || {}; const mi = mInfo({ days:sel.days, hour:sel.hour, kids:r.kids, plans:r.plans }); if (!mi.n || !mi.fit) return; go('mpay', { days:mi.days, hour:mi.hour, kids:r.kids, plans:r.plans || {}, method:'instapay' }); return; }
    if (act === 'm-to-transfer') { const r = S.route.p; go('mtransfer', { days:r.days, hour:r.hour, kids:r.kids, plans:r.plans || {}, method:r.method || 'instapay' }); return; }
    if (act === 'refresh') { await refresh(); render(); return; }
    if (act === 'logout') { logout(); go('home'); return; }

    if (act === 'do-addchild') {
      const f = S.form;
      const name = String(f.cname || '').trim();
      const age = Math.max(1, Math.min(18, Number(unar(String(f.cage || '').trim())) || 0)) || null;
      if (!name) { f.err = 'اكتب اسم الطفل واللقب'; render(); return; }
      if (name.split(/\s+/).filter(Boolean).length < 2) { f.err = 'اكتب اسم الطفل واللقب مع بعض، زي: اسامة موسي'; render(); return; }
      if (!age) { f.err = 'اكتب سن الطفل بالأرقام'; render(); return; }
      f.err = '';
      await api('/rest/v1/p_children', { method:'POST', auth: token(), body:[{ guardian_id: S.session.user.id, name, age, status: 'none' }] });
      await refresh(); S.form = {}; toast('اتضاف الطفل'); go('children'); return;
    }
    if (act === 'do-register') {
      const f = S.form;
      const gname = String(f.gname || '').trim();
      const mobile = normMobile(f.mobile);
      const pass = String(f.pass || '');
      const n = Math.max(0, Math.min(5, Number(unar(f.count === undefined ? '٢' : f.count)) || 0));
      const names = [];
      const ages = [];
      for (let i = 0; i < n; i++) { names.push(String(f['name' + i] || '').trim()); ages.push(Number(unar(String(f['age' + i] || '').trim())) || null); }
      const code = String(f.code || '').trim().toUpperCase();
      if (!code) { f.err = 'اكتب كود الدعوة اللي الكابتن بعتهولك'; render(); return; }
      let st = 'ok';
      try { st = await api('/rest/v1/rpc/p_invite_state', { method:'POST', body:{ p_code: code } }); } catch (e) { st = 'unknown'; }
      const codeMsg = { empty: 'اكتب كود الدعوة اللي الكابتن بعتهولك', unknown: 'الكود مش صح — راجع الكود مع الكابتن', cancelled: 'الكود ده ملغي — كلّم الكابتن', used: 'الكود ده اتستخدم خلاص — كلّم الكابتن', expired: 'الكود ده انتهت صلاحيته — كلّم الكابتن' }[st];
      if (codeMsg) { f.err = codeMsg; render(); return; }
      if (gname.length < 3) { f.err = 'اكتب اسمك'; render(); return; }
      if (mobile.length < 8) { f.err = 'اكتب رقم موبايل صح'; render(); return; }
      if (pass.length < 8) { f.err = 'الباسورد ٨ حروف أو أرقام على الأقل'; render(); return; }
      if (n > 0 && names.some(x => !x)) { f.err = 'اكتب اسم كل طفل واللقب'; render(); return; }
      if (n > 0 && names.some(x => x.trim().split(/\s+/).filter(Boolean).length < 2)) { f.err = 'اكتب اسم الطفل واللقب مع بعض، زي: اسامة موسي'; render(); return; }
      f.err = '';
      await signup(mobile, pass);
      const uid = S.session.user.id;
      try {
        await api('/rest/v1/rpc/p_redeem_invite', { method:'POST', auth: token(), body:{ p_code: code, p_name: gname, p_mobile: mobile } });
      } catch (e1) {
        await api('/rest/v1/rpc/p_abort_signup', { method:'POST', auth: token(), body:{} }).catch(() => {});
        logout();
        throw e1;
      }
      if (names.length) await api('/rest/v1/p_children', { method:'POST', auth: token(), body: names.map((nm, i) => ({ guardian_id: uid, name: nm, age: ages[i], status: 'none' })) });
      await loadMe(); await refresh(); go('children'); return;
    }
    if (act === 'do-resume') {
      const f = S.form;
      const gname = String(f.gname || '').trim();
      const mobile = normMobile(f.mobile);
      const code = String(f.code || '').trim().toUpperCase();
      if (!code) { f.err = 'اكتب كود الدعوة اللي الكابتن بعتهولك'; render(); return; }
      let st = 'ok';
      try { st = await api('/rest/v1/rpc/p_invite_state', { method:'POST', body:{ p_code: code } }); } catch (e) { st = 'unknown'; }
      const codeMsg = { empty: 'اكتب كود الدعوة اللي الكابتن بعتهولك', unknown: 'الكود مش صح — راجع الكود مع الكابتن', cancelled: 'الكود ده ملغي — كلّم الكابتن', used: 'الكود ده اتستخدم خلاص — كلّم الكابتن', expired: 'الكود ده انتهت صلاحيته — كلّم الكابتن' }[st];
      if (codeMsg) { f.err = codeMsg; render(); return; }
      if (gname.length < 3) { f.err = 'اكتب اسمك'; render(); return; }
      if (mobile.length < 8) { f.err = 'اكتب رقم موبايل صح'; render(); return; }
      f.err = '';
      try { await api('/rest/v1/rpc/p_redeem_invite', { method:'POST', auth: token(), body:{ p_code: code, p_name: gname, p_mobile: mobile } }); }
      catch (e1) { f.err = arErr(e1 && e1.message); render(); return; }
      await loadMe(); await refresh(); S.form = {}; toast('اتكمّل حسابك'); go('children'); return;
    }
    if (act === 'do-login') {
      const f = S.form;
      const mobile = normMobile(f.mobile);
      const pass = String(f.pass || '');
      if (!mobile || !pass) { f.err = 'اكتب الرقم والباسورد'; render(); return; }
      f.err = '';
      await signin(mobile, pass);
      await loadMe(); await refresh();
      go('children'); return;
    }
    if (act === 'do-edit') {
      const f = S.form;
      const name = String(f.name || '').trim();
      const mobile = String(f.mobile || '').trim();
      if (!name || mobile.length < 8) { f.err = 'اكتب اسمك ورقم صح'; render(); return; }
      await api('/rest/v1/p_guardians?id=eq.' + S.session.user.id, { method:'PATCH', auth: token(), body:{ name, mobile } });
      await loadMe(); await refresh(); toast('اتحفظ'); go('account'); return;
    }
    if (act === 'm-send') {
      const p = S.route.p;
      const mi = mInfo(p);
      if (!mi.n) { p.err = 'اختار طفل واحد على الأقل'; render(); return; }
      await refresh();
      const kids = mi.kids.filter(k => { const live = byId(S.children, k.id); return live && live.status === 'none'; });
      if (!kids.length) { p.err = 'الأطفال اللي اختارتهم بقى عندهم حجز — رجع لأطفالي'; render(); return; }
      const size = Math.min(5, kids.length);
      const g = findGroup(mi.days, mi.hour, size);
      if (g && occupancy(g) + kids.length > g.size) { p.err = 'الموعد ده بقى ملان — اختار موعد تاني'; render(); return; }
      p.err = '';
      await api('/rest/v1/p_requests', { method:'POST', auth: token(), body: kids.map(k => ({
        child_id: k.id, guardian_id: S.session.user.id,
        group_id: g ? g.id : null, size, days: mi.days, hour: mi.hour,
        amount: priceOf(size, (p.plans && p.plans[k.id]) || planOf(k)), method: p.method || 'instapay', plan: (p.plans && p.plans[k.id]) || planOf(k), status: 'sent', pay_number: chosenNum(p.method || 'instapay')
      })) });
      for (const k of kids) await api('/rest/v1/p_children?id=eq.' + k.id, { method:'PATCH', auth: token(), body:{ status:'pending' } });
      await refresh(); toast('الطلب اتبعت للكابتن'); go('children'); return;
    }
    if (act === 'send-request') {
      const id = t.getAttribute('data-id');
      const r = S.route.p;
      const k = byId(S.children, id);
      const g = findGroup(r.days, r.hour, r.size);
      const plans = r.plans || {};
      const plan = plans[k.id] || r.plan || planOf(k);
      const othersS = S.children.filter(c => c.id !== k.id && c.status === 'none');
      const kids = (r.both && othersS.length) ? [k].concat(othersS) : [k];
      for (const kid of kids) {
        await api('/rest/v1/p_requests', { method:'POST', auth: token(), body:[{
          child_id: kid.id, guardian_id: S.session.user.id,
          group_id: g ? g.id : null, size: r.size, days: r.days, hour: r.hour,
          amount: priceOf(r.size, (r.plans && r.plans[kid.id]) || planOf(kid)), method: r.method || 'instapay', plan: (r.plans && r.plans[kid.id]) || planOf(kid), status: 'sent', pay_number: chosenNum(r.method || 'instapay')
        }]});
        await api('/rest/v1/p_children?id=eq.' + kid.id, { method:'PATCH', auth: token(), body:{ status:'pending' } });
      }
      await refresh(); toast('الطلب اتبعت للكابتن'); go('children'); return;
    }
  } catch (err) {
    const msg = err && err.message ? err.message : '';
    S.form.err = arErr(msg);
    render();
  }
});

(async function boot() {
  await loadPrices();
  await restore();
  if (S.session) { try { await loadMe(); await refresh(); } catch (e) {} }
  render();
})();
