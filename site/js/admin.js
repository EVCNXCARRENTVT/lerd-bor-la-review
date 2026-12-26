// หลังบ้านสำหรับทีมงาน
const ROLES = {owner: 'เจ้าของ', sales: 'แอดมินขาย', stock: 'พนักงานสต็อก', accountant: 'บัญชี', driver: 'พนักงานส่ง', pending: 'รอเจ้าของอนุมัติ'};
const TABS = [['orders', 'ออเดอร์', 'owner sales stock accountant'], ['pos', 'ขายหน้าร้าน/เพจ', 'owner sales'], ['stock', 'สต็อก', 'owner stock accountant sales'], ['products', 'สินค้า', 'owner sales'], ['report', 'ยอดขายและกำไร', 'owner accountant'], ['customers', 'ลูกค้า', 'owner sales'], ['expenses', 'รายรับรายจ่าย', 'owner accountant'], ['team', 'ทีมงาน', 'owner'], ['settings', 'ตั้งค่า', 'owner accountant'], ['jobs', 'งานส่งของ', 'driver']];
const ST = {new: ['ใหม่', 'p'], confirmed: ['ยืนยันแล้ว', 'o'], packed: ['แพ็กแล้ว', 'o'], shipping: ['กำลังส่ง', 'o'], delivered: ['ส่งถึงแล้ว', 'g'], cancelled: ['ยกเลิก', 'r']};
const PAY = {unpaid: ['ยังไม่จ่าย', 'r'], collected: ['ขนส่งเก็บเงินแล้ว รอโอน', 'o'], paid: ['จ่ายแล้ว', 'g'], refunded: ['คืนเงินแล้ว', '']};
const CH = {web: 'เว็บ', page: 'เพจ', store: 'หน้าร้าน'};
const METHOD = {transfer: 'โอนเงิน', cod: 'เก็บปลายทาง', cash: 'เงินสด'};
let ME, A = {};
const is = (...r) => r.includes(ME.role);
const tag = ([n, c]) => `<span class="tag ${c}">${n}</span>`;
const opts = (o, sel) => Object.entries(o).map(([v, n]) => `<option value="${v}"${v === sel ? ' selected' : ''}>${n}</option>`).join('');
const vlabel = (v, p) => `${p.name} · ${v.color} · ${v.size}`;
const page = h => { $('#page').innerHTML = h };
const lowList = prods => prods.filter(p => p.active).flatMap(p => p.variants.filter(v => v.active && v.stock <= +A.set.low_stock).map(v => [v, p]));

async function renderAdmin() {
  document.body.className = 'staff'; document.documentElement.lang = 'th';
  ME = await api.me();
  const tabs = ME ? TABS.filter(x => x[2].split(' ').includes(ME.role)) : [];
  if (!ME) return renderLogin();
  let tab = location.hash.split('-')[1]; if (!tabs.some(x => x[0] === tab)) tab = tabs[0]?.[0];
  $('#app').innerHTML = `${api.demo ? `<div class="demo"><div class="w row">โหมดทดลอง · ลองเป็นตำแหน่ง <select id="demoRole" style="width:auto">${opts(Object.fromEntries(Object.entries(ROLES).filter(([k]) => k !== 'pending')), ME.role)}</select><button class="small" data-act="reset">ล้างข้อมูลตัวอย่าง</button></div></div>` : ''}
    <header class="top" id="hd"><div class="w"><img src="img/icon.png" alt=""><button class="name" data-act="home">LERD BOR LA <i>หลังบ้าน</i></button><span class="sm desk">${esc(ME.name || ME.email)} · ${ROLES[ME.role]}</span><button class="small desk" data-act="home">ดูหน้าร้าน</button>${api.demo ? '' : '<button class="small desk" data-act="out">ออกจากระบบ</button>'}<button class="burger" id="burger" aria-label="เมนู" aria-expanded="false">☰</button></div>
    <nav class="tabs" id="menu"><div class="w"><span class="sm mute mob">${esc(ME.name || ME.email)} · ${ROLES[ME.role]}</span>${tabs.map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}<button class="mob" data-act="home">ดูหน้าร้าน</button>${api.demo ? '' : '<button class="mob" data-act="out">ออกจากระบบ</button>'}</div></nav></header><div class="w page" id="page"><p class="empty">กำลังโหลด...</p></div>`;
  const menu = open => { $('#hd').classList.toggle('open', open); $('#burger').setAttribute('aria-expanded', open) };
  $('#burger').onclick = () => menu(!$('#hd').classList.contains('open'));
  $('#menu').addEventListener('click', () => menu(false));
  if (!tab) return page(`<div class="panel stackv"><h1>รอเจ้าของร้านอนุมัติ</h1><p>บัญชีของคุณสมัครแล้ว ให้เจ้าของร้านเข้าเมนู "ทีมงาน" แล้วกำหนดตำแหน่งให้ จากนั้นกดโหลดใหม่</p><div><button data-act="reload">โหลดใหม่</button></div></div>`);
  try { A.set = await api.settings(); await VIEWS[tab]() } catch (e) { console.error(e); page(`<div class="panel"><p class="err">${esc(errText(e))}</p><button data-act="reload">ลองใหม่</button></div>`) }
}
// โหลดเฉพาะเนื้อหาของเมนูที่เปิดอยู่ หน้าจอจึงอยู่ตรงที่เดิม
const reload = async () => {
  const view = VIEWS[$('#menu button.on')?.dataset.tab];
  if (!view) return renderAdmin();
  const y = scrollY, xs = $$('#page .scroll').map(e => e.scrollLeft);
  A.set = await api.settings(); await view();
  $$('#page .scroll').forEach((e, i) => e.scrollLeft = xs[i] || 0); scrollTo(0, y);
};
const act = (btn, fn, msg = 'บันทึกแล้ว') => busy(btn, async () => { await fn(); closeDlg(); await reload(); toast(msg) });

function renderLogin() {
  let signup = false;
  const draw = () => {
    $('#app').innerHTML = `<div class="login stackv"><img src="img/logo.png?v=9" alt="LERD BOR LA Review"><form class="panel stackv" id="lg"><h1>${signup ? 'สมัครบัญชีทีมงาน' : 'เข้าสู่ระบบทีมงาน'}</h1>
      ${signup ? '<label class="f">ชื่อของคุณ<input name="name" id="lg-name" required></label>' : ''}
      <label class="f">อีเมล<input name="email" id="lg-email" type="email" required autocomplete="email"></label>
      <label class="f">รหัสผ่าน${signup ? ' (อย่างน้อย 8 ตัว)' : ''}<input name="password" id="lg-pass" type="password" required minlength="${signup ? 8 : 1}" autocomplete="${signup ? 'new-password' : 'current-password'}"></label>
      <p class="err" role="alert"></p><button class="main">${signup ? 'สมัคร' : 'เข้าสู่ระบบ'}</button>
      ${!signup && api.resetPassword ? '<button type="button" class="link" id="fg">ลืมรหัสผ่าน</button>' : ''}
      <button type="button" class="link" id="sw">${signup ? 'มีบัญชีแล้ว เข้าสู่ระบบ' : 'พนักงานใหม่ สมัครบัญชี'}</button></form><button class="link" data-act="home">กลับหน้าร้าน</button></div>`;
    $('#sw').onclick = () => { signup = !signup; draw() };
    if ($('#fg')) $('#fg').onclick = e => {
      const email = $('#lg-email').value.trim();
      if (!email || !$('#lg-email').checkValidity()) { $('#lg .err').textContent = 'พิมพ์อีเมลของคุณในช่องด้านบนก่อน แล้วกด "ลืมรหัสผ่าน" อีกครั้ง'; return $('#lg-email').focus() }
      busy(e.target, async () => { await api.resetPassword(email); $('#lg .err').textContent = 'ส่งอีเมลแล้ว เปิดอีเมลแล้วกดลิงก์เพื่อตั้งรหัสใหม่ (ดูในกล่องจดหมายขยะด้วย)' });
    };
    $('#lg').onsubmit = e => {
      e.preventDefault(); const f = formData(e.target);
      busy(e.submitter, async () => {
        $('#lg .err').textContent = '';
        try {
          if (signup) { const r = await api.signUp(f.email, f.password, f.name); if (!r.session) { signup = false; draw(); return toast('สมัครแล้ว กรุณากดยืนยันในอีเมล แล้วเข้าสู่ระบบ') } }
          else await api.signIn(f.email, f.password);
          await renderAdmin();
        } catch (x) { if ($('#lg .err')) $('#lg .err').textContent = errText(x); throw x }
      });
    };
  };
  draw();
}

// เปิดจากลิงก์ในอีเมลกู้รหัส
function renderNewPassword() {
  document.body.className = 'staff';
  $('#app').innerHTML = `<div class="login stackv"><img src="img/logo.png?v=9" alt="LERD BOR LA Review"><form class="panel stackv" id="np"><h1>ตั้งรหัสผ่านใหม่</h1>
    <label class="f">รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)<input name="password" id="np-pass" type="password" required minlength="8" autocomplete="new-password"></label>
    <p class="err" role="alert"></p><button class="main">บันทึกรหัสใหม่</button></form></div>`;
  $('#np').onsubmit = e => { e.preventDefault(); const {password} = formData(e.target); busy(e.submitter, async () => { await api.newPassword(password); toast('เปลี่ยนรหัสแล้ว'); history.replaceState(null, '', location.pathname + '#admin'); await renderAdmin() }) };
}

// ตอนนี้ของอยู่ที่ใคร เงินอยู่ที่ไหน และใครทำอะไรไปแล้ว
function orderWhere(o) {
  const h = o.history || [], last = k => [...h].reverse().find(e => e.s === k);
  const driver = last('shipping')?.driver;
  const goods = {new: 'ของอยู่ในสต็อก · รอแอดมินยืนยัน', confirmed: 'ของอยู่ในสต็อก · รอพนักงานสต็อกแพ็ก', packed: 'แพ็กแล้ว อยู่ที่ร้าน · รอส่งออก',
    shipping: o.driver_id ? `ของอยู่กับพนักงานส่ง${driver ? ' ' + driver : ''}` : `ของอยู่กับขนส่ง ${o.courier || ''}${o.tracking ? ' · เลขพัสดุ ' + o.tracking : ''}`,
    delivered: 'ของถึงลูกค้าแล้ว', cancelled: 'ยกเลิกแล้ว ของกลับเข้าสต็อก'}[o.status];
  const money = {unpaid: o.pay_method === 'cod' ? 'ยังไม่เก็บเงิน (เก็บปลายทาง)' : o.slip_path ? 'ลูกค้าแนบสลิปแล้ว รอตรวจเงินเข้า' : 'ยังไม่ได้รับเงิน',
    collected: 'เงินอยู่กับบริษัทขนส่ง รอโอนให้ร้าน', paid: 'ร้านรับเงินแล้ว', refunded: 'คืนเงินแล้ว'}[o.pay_status];
  const what = (e, i) => !i ? 'สั่งซื้อ' : e.s !== h[i - 1].s ? {confirmed: 'ยืนยันออเดอร์', packed: 'แพ็กแล้ว', shipping: 'ส่งของออก', delivered: 'ส่งถึงแล้ว', cancelled: 'ยกเลิก'}[e.s] || e.s : PAY[e.p][0];
  return `<div class="where"><div><b>ของ:</b> ${esc(goods)}</div><div><b>เงิน:</b> ${money}</div>
    ${h.length ? `<details><summary>ประวัติ: ล่าสุด ${esc(h[h.length - 1].by)}</summary>${h.map((e, i) => `<div class="row sp sm"><span>${what(e, i)} · ${esc(e.by)}${e.s === 'shipping' && e.driver && what(e, i) === 'ส่งของออก' ? ' → ' + esc(e.driver) : ''}</span><span class="mute">${when(e.at)}</span></div>`).join('')}</details>` : ''}</div>`;
}

// แถวสินค้าในออเดอร์: รูป รหัส สี ไซซ์ จำนวน ราคา ให้คนแพ็กหยิบไม่ผิด
function itemRow(i) {
  const p = (A.prods || []).find(p => p.variants.some(v => v.id === i.variant_id)), v = p?.variants.find(v => v.id === i.variant_id);
  return `<div class="oline">${p && imgUrl(p.image_url) ? `<button class="pic" data-zoom="${p.id}" data-color="${esc(v?.color)}" aria-label="ดูรูปใหญ่ ${esc(i.name)}">${picture(p, v?.hex, v?.color)}</button>` : `<span class="pic">${p ? picture(p, v?.hex, v?.color) : ''}</span>`}
    <div><b>${esc(i.name)}</b><div class="sm mute">${esc(p?.code || '')}</div><div class="attr"><span>สี <b>${esc(i.color)}</b></span><span>ไซซ์ <b>${esc(i.size)}</b></span><span class="q">× ${i.qty}</span></div>
    <div class="sm">${fmt(i.price_lak)}${i.qty > 1 ? ` · รวม ${fmt(i.price_lak * i.qty)}` : ''}</div></div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-zoom]'); if (!b) return;
  const p = (A.prods || []).find(p => p.id === +b.dataset.zoom); if (p) dialog(`${head(p.code + ' ' + p.name)}<div class="zoom">${picture(p, undefined, b.dataset.color)}</div>`, true);
});

function orderCard(o) {
  const open = o.status !== 'cancelled';
  const btns = [
    o.status === 'new' && is('owner', 'sales') && ['confirmed', 'ยืนยันออเดอร์', 'main'],
    o.status === 'confirmed' && is('owner', 'sales', 'stock') && ['packed', 'แพ็กแล้ว', 'main'],
    o.status === 'packed' && is('owner', 'sales', 'stock') && ['ship', 'ส่งของ', 'main'],
    o.status === 'shipping' && is('owner', 'sales', 'stock') && ['ship', 'แก้ข้อมูลส่ง', ''],
    o.status === 'shipping' && is('owner', 'sales', 'driver') && ['delivered', o.pay_method === 'cod' && o.pay_status === 'unpaid' ? 'ส่งถึง + เก็บเงินแล้ว' : 'ส่งถึงแล้ว', 'main'],
    open && (o.pay_status === 'unpaid' && is('owner', 'sales', 'accountant') || o.pay_status === 'collected' && is('owner', 'accountant')) && ['pay', o.pay_status === 'collected' ? 'รับยอดเงินแล้ว' : 'รับเงินแล้ว', ''],
    open && (o.status !== 'delivered' && is('owner', 'sales') || is('owner')) && ['cancelled', o.status === 'delivered' ? 'คืนของ/ยกเลิก' : 'ยกเลิก', 'danger']
  ].filter(Boolean);
  return `<article class="panel ord"><div class="row sp"><b>${esc(o.no)}</b><span class="row">${tag(ST[o.status])}${tag(PAY[o.pay_status])}</span></div>
    <div class="sm mute">${when(o.created_at)} · ${CH[o.channel]} · ${METHOD[o.pay_method]}</div>
    ${o.customer_name || o.phone ? `<div><b>${esc(o.customer_name)}</b> ${o.phone ? `<a href="tel:${esc(o.phone)}">${esc(o.phone)}</a>` : ''}<div class="sm">${esc(o.address)}</div>${o.note ? `<div class="sm box">${esc(o.note)}</div>` : ''}</div>` : ''}
    ${orderWhere(o)}
    <div>${o.items.map(itemRow).join('')}</div>
    ${+o.discount_lak ? `<div class="sm">ส่วนลด/บัตรส่วนลด -${fmt(o.discount_lak)}</div>` : ''}${+o.shipping_lak && !o.express ? `<div class="sm">ค่าส่ง ${fmt(o.shipping_lak)}</div>` : ''}
    <div class="row sp"><span class="price num">${fmt(o.total_cur, o.currency)}</span>${o.currency !== 'LAK' ? `<span class="sm mute">${fmt(o.total_lak)}</span>` : ''}</div>
    ${o.courier || o.tracking ? `<div class="sm">ส่งโดย ${esc([o.courier, o.tracking].filter(Boolean).join(' · '))}</div>` : ''}
    ${o.channel === 'web' && o.pay_method === 'cod' ? `<div class="sm">รวมค่าบริการ COD ${fmt(o.cod_fee_lak || 0)}</div>` : ''}
    ${o.express ? `<div><span class="tag p">ส่งด่วนภายในวัน</span> <span class="sm">ค่าส่ง ${fmt(o.shipping_lak)}</span></div>` : ''}
    ${o.slip_path ? `<div class="row"><button class="small" data-slip="${esc(o.slip_path)}" data-twin="${esc(slipTwins(o, A.orders || []).join(', '))}">ตรวจสลิปโอนเงิน</button>${slipTwins(o, A.orders || []).length ? '<span class="tag p">สลิปซ้ำ</span>' : ''}</div>` : ''}
    ${btns.length ? `<div class="row">${btns.map(([k, n, c]) => `<button class="small ${c}" data-o="${o.id}" data-do="${k}">${n}</button>`).join('')}</div>` : ''}</article>`;
}
function bindOrders(list) {
  $$('[data-o]').forEach(b => b.onclick = () => {
    const o = list.find(o => o.id === +b.dataset.o), k = b.dataset.do;
    if (k === 'ship') return shipDlg(o);
    if (k === 'pay') return confirmDlg(`ยืนยันว่าได้รับเงิน ${fmt(o.total_cur, o.currency)} ของ ${o.no}`, () => api.confirmPay(o.id));
    if (k === 'cancelled') return confirmDlg(`ยกเลิก ${o.no} และคืนของเข้าสต็อก`, () => api.setStatus(o.id, 'cancelled'));
    if (k === 'delivered') return confirmDlg(`ยืนยันว่าส่ง ${o.no} ถึงลูกค้าแล้ว`, () => api.setStatus(o.id, 'delivered'));
    act(b, () => api.setStatus(o.id, k));
  });
}
function confirmDlg(msg, fn) {
  const d = dialog(`${head('ยืนยันรายการ')}<p>${esc(msg)}</p><p class="err"></p><div class="row end"><button data-close>ไม่ใช่</button><button class="main" id="yes">ยืนยัน</button></div>`, true);
  $('#yes', d).onclick = e => act(e.target, fn);
}
async function shipDlg(o) {
  const drivers = (await api.staff()).filter(s => s.role === 'driver');
  const d = dialog(`${head('ส่งของ ' + o.no)}<form class="stackv" id="sf"><label class="f">พนักงานส่งของร้าน<select name="driver_id" id="sf-d"><option value="">ใช้ขนส่งข้างนอก</option>${drivers.map(s => `<option value="${esc(s.user_id)}"${s.user_id === o.driver_id ? ' selected' : ''}>${esc(s.name || s.email)}</option>`).join('')}</select></label>
    <label class="f">บริษัทขนส่ง<input name="courier" id="sf-c" value="${esc(o.courier)}"></label><label class="f">เลขพัสดุ<input name="tracking" id="sf-t" value="${esc(o.tracking)}"></label><p class="err"></p><button class="main">บันทึกการส่ง</button></form>`, true);
  $('#sf', d).onsubmit = e => { e.preventDefault(); act(e.submitter, () => api.setStatus(o.id, 'shipping', formData(e.target))) };
}
// ออเดอร์อื่นที่ส่งรูปสลิปไฟล์เดียวกัน
const slipTwins = (o, all) => o.slip_path ? all.filter(x => x.id !== o.id && x.slip_path === o.slip_path).map(x => x.no) : [];
document.addEventListener('click', e => {
  const b = e.target.closest('[data-slip]'); if (!b) return;
  busy(b, async () => {
    const u = await api.slipUrl(b.dataset.slip);
    dialog(`${head('ตรวจสลิปโอนเงิน')}${b.dataset.twin ? `<p class="err"><b>ระวัง: สลิปรูปนี้ซ้ำกับออเดอร์ ${esc(b.dataset.twin)}</b></p>` : ''}<img class="qr" src="${imgUrl(u)}" alt="สลิป">
      <div class="box sm"><b>ก่อนกด "รับเงินแล้ว"</b><br>1. เปิดแอปธนาคารของร้าน ต้องมีเงินเข้าจริง ยอดและเวลาตรงกับสลิป<br>2. สลิป BCEL One: ใช้แอป BCEL OneProof สแกน QR บนสลิป<br>3. รูปสลิปอย่างเดียวยืนยันไม่ได้ว่าเงินเข้าแล้ว</div>`, true);
  });
});
async function viewOrders() {
  const [list, prods] = await Promise.all([api.orders(), api.products()]); A.orders = list; A.prods = prods; A.filter ||= 'open';
  const F = {open: ['ต้องจัดการ', o => !['delivered', 'cancelled'].includes(o.status)], money: ['รอรับเงิน', o => o.status !== 'cancelled' && ['unpaid', 'collected'].includes(o.pay_status)], delivered: ['ส่งแล้ว', o => o.status === 'delivered'], cancelled: ['ยกเลิก', o => o.status === 'cancelled'], all: ['ทั้งหมด', () => true]};
  const shown = list.filter(F[A.filter][1]);
  page(`<div class="row sp"><h1>ออเดอร์</h1><button class="small" data-act="reload">โหลดใหม่</button></div><div class="chips">${Object.entries(F).map(([k, [n, f]]) => `<button class="${k === A.filter ? 'on' : ''}" data-f="${k}">${n} ${list.filter(f).length}</button>`).join('')}</div>
    <div class="ords">${shown.map(orderCard).join('') || '<p class="empty">ไม่มีออเดอร์ในกลุ่มนี้</p>'}</div>`);
  $$('[data-f]').forEach(b => b.onclick = () => { A.filter = b.dataset.f; viewOrders() });
  bindOrders(list);
}
async function viewJobs() {
  A.prods = await api.products();
  const list = A.orders = await api.orders(), todo = list.filter(o => o.status === 'shipping'), done = list.filter(o => o.status === 'delivered').slice(0, 20);
  page(`<div class="row sp"><h1>งานส่งของ ${todo.length} งาน</h1><button class="small" data-act="reload">โหลดใหม่</button></div><div class="ords">${todo.map(orderCard).join('') || '<p class="empty">ยังไม่มีงานส่ง</p>'}</div>${done.length ? `<h2>ส่งแล้วล่าสุด</h2><div class="ords">${done.map(orderCard).join('')}</div>` : ''}`);
  bindOrders(list);
}

async function viewPos() {
  const prods = (await api.products()).filter(p => p.active);
  const all = prods.flatMap(p => p.variants.filter(v => v.active && v.stock > 0).map(v => [v, p]));
  A.pos ||= []; A.channel ||= 'store'; A.pcur ||= 'LAK'; let q = '';
  page(`<h1>บันทึกการขาย</h1><div class="pos"><section class="panel stackv"><input id="pq" type="search" placeholder="ค้นหารุ่น รหัส สี หรือไซซ์ เช่น HL01 ดำ 38" aria-label="ค้นหาสินค้า"><div id="pl"></div></section><section class="panel stackv" id="bill"></section></div>`);
  const results = () => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = all.filter(([v, p]) => words.every(w => [p.code, p.name, v.color, v.size].join(' ').toLowerCase().includes(w)));
    $('#pl').innerHTML = hits.slice(0, 30).map(([v, p]) => `<div class="li"><span class="pic">${picture(p, v.hex, v.color)}</span><div><b>${esc(p.code)}</b> ${esc(p.name)}<div class="sm mute">${esc(v.color)} · ไซซ์ ${esc(v.size)} · เหลือ ${v.stock} · ${+p.price_lak ? fmt(p.price_lak) : 'ยังไม่ตั้งราคา'}</div></div><button class="small" data-add="${v.id}"${+p.price_lak ? '' : ' disabled'}>เพิ่ม</button></div>`).join('') + (hits.length > 30 ? `<p class="sm mute">พบ ${hits.length} รายการ พิมพ์เพิ่มเพื่อกรอง</p>` : hits.length ? '' : '<p class="empty">ไม่พบสินค้าที่มีของ</p>');
    $$('[data-add]').forEach(b => b.onclick = () => { const id = +b.dataset.add, v = all.find(x => x[0].id === id)[0], i = A.pos.find(i => i.variant_id === id); if (i) i.qty = Math.min(i.qty + 1, v.stock); else A.pos.push({variant_id: id, qty: 1}); bill() });
  };
  const keep = {};
  const bill = () => {
    A.pos = A.pos.filter(i => i.qty > 0 && all.some(x => x[0].id === i.variant_id));
    const rows = A.pos.map(i => ({...i, x: all.find(x => x[0].id === i.variant_id)})), sub = rows.reduce((a, r) => a + r.qty * r.x[1].price_lak, 0), pg = A.channel === 'page';
    $('#bill').innerHTML = `<h2>บิลขาย</h2><div class="row">${[['store', 'หน้าร้าน'], ['page', 'เพจ']].map(([k, n]) => `<button class="small ${A.channel === k ? 'on' : ''}" data-ch="${k}">${n}</button>`).join('')}</div>
      <div>${rows.map(({x: [v, p], qty}) => `<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="sm">${esc(vlabel(v, p))}</span><span class="qty"><button data-q="-1" data-v="${v.id}" aria-label="ลด">−</button><b>${qty}</b><button data-q="1" data-v="${v.id}" aria-label="เพิ่ม"${qty >= v.stock ? ' disabled' : ''}>+</button></span></div>`).join('') || '<p class="mute">กด "เพิ่ม" ที่สินค้าเพื่อใส่บิล</p>'}</div>
      <form class="stackv" id="sale">${pg ? `<label class="f">ชื่อลูกค้า<input name="name" id="s-name" required minlength="2"></label><label class="f">เบอร์โทร<input name="phone" id="s-phone" type="tel" required minlength="8"></label><label class="f">ที่อยู่จัดส่ง<textarea name="address" id="s-addr" required minlength="5"></textarea></label>` : ''}
      <div class="g2"><label class="f">สกุลเงินที่รับ<select name="currency" id="s-cur">${opts({LAK: 'กีบ', THB: 'บาท', USD: 'ดอลลาร์'}, A.pcur)}</select></label><label class="f">วิธีจ่าย<select name="pay_method" id="s-pay">${opts(pg ? {transfer: 'โอนเงิน', cod: 'เก็บปลายทาง'} : {cash: 'เงินสด', transfer: 'โอนเงิน'})}</select></label>
      <label class="f">ส่วนลด (กีบ)<input name="discount_lak" id="s-disc" type="number" min="0" step="1000" value="0"></label>${pg ? `<label class="f">ค่าส่ง (กีบ)<input name="shipping_lak" id="s-ship" type="number" min="0" step="1000" value="${+A.set.shipping_lak}"></label>` : ''}</div>
      <label class="f">หมายเหตุ<input name="note" id="s-note"></label><div class="sum num" id="tot"></div><p class="err" role="alert"></p><button class="main"${rows.length ? '' : ' disabled'}>บันทึกการขาย</button></form>`;
    const f = $('#sale');
    Object.entries(keep).forEach(([k, v]) => { if (f.elements[k] && !(k === 'pay_method' && ![...f.elements[k].options].some(o => o.value === v))) f.elements[k].value = v });
    const tot = () => { const d = formData(f), lak = Math.max(sub - (+d.discount_lak || 0), 0) + (+d.shipping_lak || 0); $('#tot').innerHTML = `<span class="t">ยอดรับ</span><span class="t">${money(lak, A.set, d.currency)}</span>${d.currency !== 'LAK' ? `<span class="mute sm">เท่ากับ</span><span class="mute sm">${fmt(lak)}</span>` : ''}` };
    f.oninput = () => { Object.assign(keep, formData(f)); A.pcur = f.elements.currency.value; tot() }; tot();
    $$('[data-ch]').forEach(b => b.onclick = () => { A.channel = b.dataset.ch; bill() });
    $$('#bill [data-q]').forEach(b => b.onclick = () => { A.pos.find(i => i.variant_id === +b.dataset.v).qty += +b.dataset.q; bill() });
    f.onsubmit = e => {
      e.preventDefault();
      busy(e.submitter, async () => {
        const o = await api.createSale({...formData(f), channel: A.channel, items: A.pos});
        A.pos = []; await viewPos();
        dialog(`${head('บันทึกการขายแล้ว')}<p style="font-size:32px;font-weight:700">${esc(o.no)}</p><p class="price">${fmt(o.total_cur, o.currency)}</p><button class="main" data-close>ขายรายการต่อไป</button>`, true);
      });
    };
  };
  $('#pq').oninput = e => { q = e.target.value; results() };
  results(); bill();
}

async function viewStock() {
  const [prods, costs, moves] = await Promise.all([api.products(), is('owner', 'accountant') ? api.costs() : null, is('owner', 'stock', 'accountant') ? api.moves() : []]);
  const vmap = new Map(prods.flatMap(p => p.variants.map(v => [v.id, [v, p]]))), low = lowList(prods), can = is('owner', 'stock', 'accountant');
  const total = [...vmap.values()].reduce((a, [v]) => a + v.stock, 0);
  page(`<div class="row sp"><h1>สต็อกตามรุ่น สี ไซซ์</h1>${is('owner', 'sales') ? '<button class="small main" id="addP">+ เพิ่มสินค้าใหม่</button>' : ''}<input id="sq" type="search" style="max-width:280px" placeholder="ค้นหารุ่นหรือรหัส" aria-label="ค้นหา" value="${esc(A.sq || '')}"></div>
    <p>ในสต็อกรวม <b>${total}</b> ชิ้น · ใกล้หมดหรือหมด <b>${low.length}</b> แบบ (เหลือ ${A.set.low_stock} ชิ้นหรือน้อยกว่า)${can ? ' · กดที่ตัวเลขเพื่อรับของเข้าหรือปรับยอด' : ''}</p>
    <label class="c"><input type="checkbox" id="onlyLow"${A.onlyLow ? ' checked' : ''}> แสดงเฉพาะรุ่นที่ใกล้หมด</label><div id="sl" class="ords"></div>
    ${moves.length ? `<section class="panel"><h2>ความเคลื่อนไหวล่าสุด</h2><div class="scroll"><table><tr><th>เวลา</th><th>สินค้า</th><th>รายการ</th><th class="num">จำนวน</th><th class="num">คงเหลือ</th><th>โดย</th></tr>${moves.slice(0, 40).map(m => { const x = vmap.get(m.variant_id); return `<tr><td class="sm">${when(m.created_at)}</td><td>${x ? esc(vlabel(...x)) : ''}</td><td>${{receive: 'รับเข้า', sale: 'ขาย', cancel: 'คืนจากยกเลิก', adjust: 'ปรับยอด'}[m.kind]}<div class="sm mute">${esc(m.note)}</div></td><td class="num">${m.qty > 0 ? '+' : ''}${m.qty}</td><td class="num">${m.balance}</td><td class="sm">${esc(m.by_name || 'ลูกค้า')}</td></tr>` }).join('')}</table></div></section>` : ''}`);
  const draw = () => {
    const q = (A.sq || '').toLowerCase();
    $('#sl').innerHTML = prods.filter(p => (p.active || p.variants.some(v => v.stock)) && [p.code, p.name].join(' ').toLowerCase().includes(q) && (!A.onlyLow || low.some(x => x[1] === p))).map(p => {
      const vs = p.variants.filter(v => v.active), sizes = uniq(vs.map(v => v.size)).sort(sizeSort), colors = uniq(vs.map(v => v.color));
      return `<section class="panel"><div class="shead"><span class="pic">${picture(p)}</span><div><h2>${esc(p.code)} ${esc(p.name)}</h2><p class="sm">ราคา ${isThb(p) ? fmt(p.price_thb, 'THB') : +p.price_lak ? fmt(p.price_lak) : 'ยังไม่ตั้ง'}</p>${is('owner', 'sales', 'stock') ? `<button class="small main" data-add-size="${p.id}">+ เพิ่มไซซ์ / สี</button> <button class="small" data-each="${p.id}">ไซซ์ของแต่ละสี</button> <button class="small danger" data-del-size="${p.id}">ลบไซซ์</button>` : ''}${is('owner', 'sales') ? ` <button class="small" data-media="${p.id}">รูป / คลิป</button>` : ''}</div></div><div class="scroll"><table class="mx"><tr><th>สี / ไซซ์</th>${sizes.map(s => `<th>${esc(s)}</th>`).join('')}</tr>${colors.map(c => `<tr><th>${esc(c)}</th>${sizes.map(s => { const v = vs.find(v => v.color === c && v.size === s); return `<td>${v ? `<button data-st="${v.id}" class="${!v.stock ? 'z' : v.stock <= +A.set.low_stock ? 'lo' : ''}"${can ? '' : ' disabled'} aria-label="${esc(c)} ${esc(s)} เหลือ ${v.stock}">${v.stock}</button>` : ''}</td>` }).join('')}</tr>`).join('')}</table></div></section>`;
    }).join('') || '<p class="empty">ไม่พบรุ่นที่ตรง</p>';
    $$('[data-st]').forEach(b => b.onclick = () => stockDlg(...vmap.get(+b.dataset.st), costs));
    $$('[data-media]').forEach(b => b.onclick = () => { productForm(prods.find(p => p.id === +b.dataset.media)); setTimeout(() => $('#p-img')?.scrollIntoView({block: 'center'}), 100) });
    $$('[data-each]').forEach(b => b.onclick = () => eachDlg(prods.find(p => p.id === +b.dataset.each)));
    $$('[data-del-size]').forEach(b => b.onclick = () => removeDlg(prods.find(p => p.id === +b.dataset.delSize)));
    $$('[data-add-size]').forEach(b => b.onclick = () => sizeDlg(prods.find(p => p.id === +b.dataset.addSize)));
  };
  if ($('#addP')) $('#addP').onclick = async () => { history.replaceState(null, '', location.pathname + location.search + '#admin-products'); await renderAdmin(); $('#newP')?.click() };
  $('#sq').oninput = e => { A.sq = e.target.value; draw() }; $('#onlyLow').onchange = e => { A.onlyLow = e.target.checked; draw() }; draw();
}
// "36-40, 42" → ['36','37','38','39','40','42']
const parseSizes = s => uniq(s.split(/[,\s]+/).filter(Boolean).flatMap(x => { const m = x.match(/^(\d{1,3})-(\d{1,3})$/); return m && +m[2] >= +m[1] && m[2] - m[1] < 30 ? Array.from({length: m[2] - m[1] + 1}, (_, i) => String(+m[1] + i)) : [x] }));
function sizeDlg(p) {
  const colors = uniq(p.variants.filter(v => v.active).map(v => v.color));
  const d = dialog(`${head('เพิ่มไซซ์ / สี · ' + p.code)}<div class="shead"><span class="pic">${picture(p)}</span><b>${esc(p.name)}</b></div>
    <form class="stackv" id="as"><label class="f">สี<select id="as-pick">${colors.length > 1 ? `<option value="*">ทุกสี (${colors.length} สี)</option>` : ''}${colors.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}<option value="">+ สีใหม่</option></select></label>
    <label class="f" id="as-new"${colors.length ? ' hidden' : ''}>ชื่อสีใหม่<input name="color" id="as-c" maxlength="40"></label>
    <label class="f">ไซซ์ (เช่น 45 หรือ 36-40 หรือ 36, 38)<input name="sizes" id="as-s" required></label>
    <label class="f">จำนวนที่เพิ่ม ต่อไซซ์ ต่อสี<input type="number" name="qty" id="as-q" min="0" max="999" value="1" required></label>
    <p class="sm mute">ไซซ์ที่มีอยู่แล้วจะบวกจำนวนเพิ่มให้</p><p class="err"></p><button class="main">เพิ่มเข้าสต็อก</button></form>`, true);
  const pick = $('#as-pick', d), box = $('#as-new', d), name = $('#as-c', d);
  const sync = () => { box.hidden = pick.value !== ''; name.required = pick.value === '' }; pick.onchange = sync; sync();
  $('#as', d).onsubmit = e => {
    e.preventDefault(); const f = formData(e.target), list = pick.value === '*' ? colors : [pick.value || f.color.trim()], sizes = parseSizes(f.sizes);
    act(e.submitter, async () => { for (const c of list) await api.addSizes(p.id, c, sizes, +f.qty) });
  };
}
function eachDlg(p) {
  const vs = p.variants.filter(v => v.active), colors = uniq(vs.map(v => v.color));
  const have = c => vs.filter(v => v.color === c).map(v => v.size).sort(sizeSort);
  const d = dialog(`${head('ไซซ์ของแต่ละสี · ' + p.code)}<form class="stackv" id="es">
    <p class="sm mute">พิมพ์ไซซ์ที่แต่ละสีมี เช่น 36-40 หรือ 42 43 ไซซ์ที่ลบออกจากช่องจะหายจากสีนั้น</p>
    ${colors.map((c, i) => `<label class="f">สี ${esc(c)}<input data-c="${i}" value="${esc(have(c).join(' '))}"></label>`).join('')}
    <label class="f">จำนวนของไซซ์ที่เพิ่มใหม่ ต่อไซซ์<input type="number" name="qty" id="es-q" min="0" max="999" value="1" required></label>
    <p class="err" role="alert"></p><button class="main">บันทึกไซซ์</button></form>`, true);
  const f = $('#es', d), btn = $('.main', f); let armed = false;
  f.oninput = () => { armed = false; btn.textContent = 'บันทึกไซซ์'; $('.err', f).textContent = '' };
  f.onsubmit = e => {
    e.preventDefault();
    const plan = colors.map((c, i) => { const want = uniq(parseSizes($(`[data-c="${i}"]`, f).value)), cur = have(c); return {c, add: want.filter(s => !cur.includes(s)), del: cur.filter(s => !want.includes(s))} });
    const lost = plan.flatMap(x => vs.filter(v => v.color === x.c && x.del.includes(v.size) && v.stock).map(v => `${x.c} ${v.size} (${v.stock} ชิ้น)`));
    if (lost.length && !armed) { armed = true; $('.err', f).textContent = 'จะลบไซซ์ที่ยังมีของ: ' + lost.join(', ') + ' กดอีกครั้งเพื่อยืนยัน'; btn.textContent = 'ยืนยันลบและบันทึก'; return }
    const qty = +$('#es-q', f).value;
    act(e.submitter, async () => { for (const x of plan) { if (x.add.length) await api.addSizes(p.id, x.c, x.add, qty); if (x.del.length) await api.removeSizes(p.id, x.c, x.del) } }, 'บันทึกไซซ์แล้ว');
  };
}
function removeDlg(p) {
  const vs = p.variants.filter(v => v.active), colors = uniq(vs.map(v => v.color)), sizes = uniq(vs.map(v => v.size)).sort(sizeSort);
  const d = dialog(`${head('ลบไซซ์ · ' + p.code)}<form class="stackv" id="rs">
    ${colors.length > 1 ? `<label class="f">สี<select name="color" id="rs-c"><option value="">ทุกสี</option>${colors.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>` : ''}
    <b>ติ๊กไซซ์ที่รุ่นนี้ไม่มี</b><div class="row">${sizes.map(s => `<label class="c"><input type="checkbox" name="s" value="${esc(s)}"> ${esc(s)}</label>`).join('')}</div>
    <p class="sm mute">ไซซ์ที่ลบจะหายจากหน้าร้าน จำนวนที่ค้างจะถูกตัดเป็น 0 ถ้าลบผิด กด "+ เพิ่มไซซ์ / สี" ใส่กลับได้</p><p class="err"></p><button class="main">ลบไซซ์ที่เลือก</button></form>`, true);
  $('#rs', d).onsubmit = e => {
    e.preventDefault(); const picked = $$('[name=s]:checked', d).map(x => x.value);
    if (!picked.length) return toast('ติ๊กไซซ์ที่จะลบก่อน');
    act(e.submitter, () => api.removeSizes(p.id, $('#rs-c', d)?.value || '', picked), 'ลบไซซ์แล้ว');
  };
}
function stockDlg(v, p, costs) {
  const money_ = is('owner', 'accountant');
  const d = dialog(`${head(vlabel(v, p))}<p>คงเหลือ <b>${v.stock}</b> ชิ้น${costs ? ` · ต้นทุนเฉลี่ย ${fmt(costs[v.id] || 0)}` : ''}</p>
    ${is('owner', 'stock') ? `<form class="stackv" id="ad"><h3>แก้จำนวนในสต็อก</h3>
      <div class="step"><button type="button" data-step="-1" aria-label="ลด">−</button><input name="n" id="ad-n" type="number" min="0" inputmode="numeric" required value="${v.stock}" aria-label="จำนวนคงเหลือ"><button type="button" data-step="1" aria-label="เพิ่ม">+</button></div>
      <button type="button" class="danger" id="ad-0">ของหมด (ตั้งเป็น 0)</button><button class="main">บันทึกจำนวน</button></form>` : ''}
    <form class="stackv" id="rc"><h3>รับของเข้า (ล็อตใหม่)</h3><div class="g2"><label class="f">จำนวน (ชิ้น)<input name="qty" id="rc-q" type="number" min="1" required></label>${money_ ? `<label class="f">ต้นทุนต่อชิ้น<input name="cost" id="rc-c" type="number" min="0" step="any" placeholder="เว้นว่าง = เท่าเดิม"></label><label class="f">สกุลเงินที่ซื้อ<select name="cur" id="rc-u">${opts({THB: 'บาท', LAK: 'กีบ', USD: 'ดอลลาร์'})}</select></label>` : ''}</div><label class="f">หมายเหตุ<input name="note" id="rc-n" placeholder="เช่น ล็อตจากร้านส่ง"></label><button class="main">รับเข้าสต็อก</button></form>
<p class="err"></p>`, true);
  $('#rc', d).onsubmit = e => { e.preventDefault(); const f = formData(e.target); act(e.submitter, () => api.receive(v.id, +f.qty, f.cost ? +f.cost : null, f.cur || 'LAK', f.note), 'รับของเข้าแล้ว') };
  if ($('#ad', d)) {
    const n = $('#ad-n', d), save = (btn, q) => act(btn, () => api.adjust(v.id, q, 'แก้จำนวนในหน้าสต็อก'), q ? 'บันทึกจำนวนแล้ว' : 'ตั้งเป็นของหมดแล้ว');
    $$('[data-step]', d).forEach(b => b.onclick = () => { n.value = Math.max(0, (+n.value || 0) + +b.dataset.step) });
    $('#ad-0', d).onclick = e => save(e.currentTarget, 0);
    $('#ad', d).onsubmit = e => { e.preventDefault(); save(e.submitter, +n.value) };
  }
}

async function viewProducts() {
  const prods = (await api.products()).filter(p => !p.deleted);
  page(`<div class="row sp"><h1>สินค้า ${prods.length} รุ่น</h1><button class="main" id="newP">เพิ่มรุ่นใหม่</button></div><div class="grid">${prods.map(p => `<button class="card" data-ed="${p.id}"><span class="pic">${picture(p)}${p.active ? '' : '<em>ซ่อนอยู่</em>'}</span><span><b>${esc(p.code)}</b> ${esc(p.name)}</span><span class="price">${isThb(p) ? fmt(p.price_thb, 'THB') : +p.price_lak ? fmt(p.price_lak) : 'ยังไม่ตั้งราคา'}</span><span class="sm mute">${p.variants.filter(v => v.active).reduce((a, v) => a + v.stock, 0)} ชิ้นในสต็อก</span></button>`).join('') || '<p class="empty">ยังไม่มีสินค้า กด "เพิ่มรุ่นใหม่" เพื่อเริ่ม</p>'}</div>`);
  $('#newP').onclick = () => productForm();
  $$('[data-ed]').forEach(b => b.onclick = () => productForm(prods.find(p => p.id === +b.dataset.ed)));
}
// ย่อรูปก่อนอัปโหลด ให้หน้าร้านโหลดเร็ว
async function shrink(file) {
  const im = await createImageBitmap(file), k = Math.min(1, 1100 / Math.max(im.width, im.height)), c = document.createElement('canvas');
  c.width = im.width * k; c.height = im.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', .82));
}
function productForm(p) {
  const vs = p?.variants.filter(v => v.active) || [];
  const colors = uniq(vs.map(v => v.color)).map(c => ({color: c, orig: c, hex: vs.find(v => v.color === c).hex, img: p.color_images?.[c] || ''}));
  if (!colors.length) colors.push({color: '', hex: '#1d1a1c'});
  let imgs = [p?.image_url, ...(p?.images || [])].filter(Boolean);
  const d = dialog(`${head(p ? 'แก้ไข ' + p.code : 'เพิ่มรุ่นใหม่')}<form class="stackv" id="pf">
    <div class="g2"><label class="f">รหัสรุ่น<input name="code" id="p-code" required value="${esc(p?.code)}" placeholder="เช่น HL03, DR01, BG01"></label><label class="f">ชื่อรุ่น<input name="name" id="p-name" required value="${esc(p?.name)}"></label><label class="f">ชื่อภาษาลาว<input name="name_lo" id="p-lo" value="${esc(p?.name_lo)}"></label>
    <label class="f">หมวด<select name="category" id="p-cat">${opts(Object.fromEntries(CATS.map(c => [c, L.th[c]])), p?.category)}</select></label><label class="f">ขายเป็นเงิน<select name="pcur" id="p-pcur">${opts({LAK: 'กีบ', THB: 'บาท'}, p && isThb(p) ? 'THB' : 'LAK')}</select></label><label class="f"><span>ราคาขาย (<b data-cl></b>, 0 = ให้ลูกค้าสอบถาม)</span><input name="price_lak" id="p-price" type="number" min="0" step="any" required value="${p ? +(isThb(p) ? p.price_thb : p.price_lak) : ''}"></label><label class="f"><span>ราคาเดิมก่อนลด (<b data-cl></b>)</span><input name="old_price_lak" id="p-old" type="number" min="1" step="any" value="${p && isThb(p) ? +p.old_price_thb || '' : p?.old_price_lak ? +p.old_price_lak : ''}"></label>
    ${is('owner') ? `<label class="f"><span id="p-costl"></span><input name="cost_lak" id="p-cost" type="number" min="0" step="any"></label>` : ''}</div>
    <label class="f">รายละเอียด<textarea name="description" id="p-desc">${esc(p?.description)}</textarea></label>
    <label class="f">รูปสินค้า เลือกได้หลายรูป หลายมุม (สูงสุด 9)<input type="file" id="p-img" accept="image/*" multiple></label><div id="il" class="thumbs"></div><p class="sm mute">รูปแรกคือรูปหลัก กดรูปอื่นเพื่อตั้งเป็นรูปหลัก</p>
    <label class="f">คลิปสินค้า 1 คลิป (สั้น ๆ ไม่เกิน 30 MB)<input type="file" id="p-vid" accept="video/mp4,video/quicktime,video/webm"></label><div id="vl"></div>
    <div><b>สี</b><div id="cl" class="stackv"></div><button type="button" class="small" id="addC">เพิ่มสี</button></div>
    <label class="f">ไซซ์ (คั่นด้วยเว้นวรรค) แยกตามสีได้ที่หน้าสต็อก<input name="sizes" id="p-sizes" required value="${esc(uniq(vs.map(v => v.size)).sort(sizeSort).join(' ') || sizesFor(p?.category || CATS[0]))}"></label>
    <label class="c"><input type="checkbox" name="active" id="p-active"${p?.active === false ? '' : ' checked'}> แสดงในหน้าร้าน</label><p class="err" role="alert"></p><button class="main">บันทึกสินค้า</button></form>`);
  const curL = () => { const thb = $('#p-pcur').value === 'THB'; $$('[data-cl]', d).forEach(e => e.textContent = thb ? 'บาท' : 'กีบ'); if ($('#p-costl')) $('#p-costl').textContent = thb ? 'ต้นทุนต่อชิ้น (บาท) ใช้กับทุกสี/ไซซ์ เว้นว่าง = เท่าเดิม' : 'ต้นทุนต่อชิ้นของสี/ไซซ์ที่เพิ่มใหม่ (กีบ)' };
  $('#p-pcur').onchange = () => { $('#p-price').value = $('#p-old').value = ''; curL() }; curL();
  const drawC = () => {
    $('#cl').innerHTML = colors.map((c, i) => `<div class="crow"><input type="color" data-i="${i}" data-k="hex" value="${hex(c.hex)}" aria-label="เฉดสี"><input data-i="${i}" data-k="color" value="${esc(c.color)}" placeholder="ชื่อสี เช่น ดำ" required aria-label="ชื่อสี">${imgs.length > 1 ? `<label class="cpick">${c.img ? `<img src="${imgUrl(c.img)}" alt="">` : ''}<select data-ci="${i}" aria-label="รูปของสีนี้"><option value="">เลือกรูปของสีนี้</option>${imgs.map((u, n) => `<option value="${esc(u)}"${u === c.img ? ' selected' : ''}>รูปที่ ${n + 1}</option>`).join('')}</select></label>` : ''}<button type="button" class="small danger" data-rm="${i}"${colors.length < 2 ? ' disabled' : ''}>เอาออก</button></div>`).join('');
    $$('[data-ci]').forEach(e => e.onchange = () => { colors[e.dataset.ci].img = e.value; drawC() });
    $$('#cl input').forEach(e => e.oninput = () => colors[e.dataset.i][e.dataset.k] = e.value);
    $$('[data-rm]').forEach(b => b.onclick = () => { colors.splice(+b.dataset.rm, 1); drawC() });
  };
  if (!p) $('#p-cat').onchange = e => { $('#p-sizes').value = sizesFor(e.target.value) };
  drawC(); $('#addC').onclick = () => { colors.push({color: '', hex: '#f0508a'}); drawC() };
  const drawI = () => {
    $('#il').innerHTML = imgs.map((u, i) => `<span class="th"><button type="button" data-main="${i}" class="${i ? '' : 'on'}" aria-label="ตั้งเป็นรูปหลัก"><img src="${imgUrl(u)}" alt=""></button><button type="button" class="small danger" data-del="${i}" aria-label="เอารูปออก">×</button></span>`).join('');
    $$('[data-main]', d).forEach(b => b.onclick = () => { imgs.unshift(...imgs.splice(+b.dataset.main, 1)); drawI() });
    $$('[data-del]', d).forEach(b => b.onclick = () => { imgs.splice(+b.dataset.del, 1); drawI() });
    drawC();
  };
  if (p && is('owner')) {
    $('#pf', d).insertAdjacentHTML('afterend', '<p><button type="button" class="small danger" id="pdel">ลบสินค้านี้</button></p>');
    $('#pdel', d).onclick = () => confirmDlg(`ลบ ${p.code} ${p.name} ออกจากรายการถาวร ของในสต็อกของรุ่นนี้จะหายไปด้วย`, () => api.deleteProduct(p.id));
  }
  drawI();
  let clip = p?.video_url || '';
  const drawV = () => {
    $('#vl').innerHTML = clip ? `<video src="${esc(clip)}" controls playsinline style="max-width:220px;max-height:260px"></video><div><button type="button" class="small danger" id="vx">เอาคลิปออก</button></div>` : '';
    if (clip) $('#vx').onclick = () => { clip = ''; drawV() };
  };
  drawV();
  $('#p-vid', d).onchange = e => { const file = e.target.files[0]; if (!file) return; if (file.size > 30 * 1048576) { e.target.value = ''; return toast('คลิปใหญ่เกิน 30 MB ให้ตัดให้สั้นลง') } busy($('#pf .main'), async () => { clip = await api.uploadVideo(file); drawV(); e.target.value = ''; toast('อัปโหลดคลิปแล้ว กดบันทึกสินค้าด้วย') }) };
  $('#p-img', d).onchange = e => e.target.files.length && busy($('#pf .main'), async () => { for (const file of [...e.target.files].slice(0, 9 - imgs.length)) { imgs.push(await api.upload(await shrink(file))); drawI() } e.target.value = ''; toast('อัปโหลดรูปแล้ว กดบันทึกสินค้าด้วย') });
  const rv = p?.reviews || [];
  if (rv.length) {
    $('#pf', d).insertAdjacentHTML('afterend', `<section class="stackv"><h3>รีวิว (${rv.length})</h3>${rv.map(r => `<div class="row sp"><span>${'★'.repeat(r.rating)} <b>${esc(r.name)}</b> ${esc(r.body)}<span class="rvp" data-rvp="${r.id}"></span></span><button class="small" data-rid="${r.id}">${r.visible === false ? 'แสดง' : 'ซ่อน'}</button></div>`).join('')}</section>`);
    showReviewPhotos(p.id, d);
    $$('[data-rid]', d).forEach(b => b.onclick = () => { const r = rv.find(r => r.id === +b.dataset.rid), on = r.visible === false; busy(b, async () => { await api.setReview(r.id, on); r.visible = on; b.textContent = on ? 'ซ่อน' : 'แสดง'; toast('บันทึกแล้ว') }) });
  }
  $('#pf', d).onsubmit = e => {
    e.preventDefault(); const f = formData(e.target), sizes = uniq(f.sizes.split(/[\s,]+/).filter(Boolean));
    delete f.sizes;
    const had = uniq(vs.map(v => v.size)), added = sizes.filter(s => !had.includes(s));
    // สีเดิมคงไซซ์ของตัวเองไว้ เพิ่มเฉพาะที่พิมพ์ใหม่ สีใหม่ได้ครบทุกไซซ์
    const sizesOf = c => c.orig ? [...vs.filter(v => v.color === c.orig && sizes.includes(v.size)).map(v => v.size), ...added] : sizes;
    const thb = f.pcur === 'THB', k = thb ? +A.set.thb_lak : 1, price = +f.price_lak, old = +f.old_price_lak > price ? +f.old_price_lak : null, cost = +f.cost_lak || 0; delete f.pcur;
    const renames = colors.filter(c => c.orig && c.color.trim() && c.color.trim() !== c.orig).map(c => ({from: c.orig, to: c.color.trim()}));
    const kept = new Map(colors.filter(c => c.color.trim()).map(c => [c.orig || c.color.trim(), c]));
    const cut = vs.filter(v => !kept.has(v.color) || !sizesOf(kept.get(v.color)).includes(v.size)).reduce((a, v) => a + v.stock, 0);
    act(e.submitter, async () => { const pid = await api.saveProduct({...f, renames, id: p?.id ?? null, price_lak: Math.round(price * k), old_price_lak: old && Math.round(old * k), cost_lak: Math.round(cost * k), image_url: imgs[0] || '', active: f.active === 'on',
      variants: colors.filter(c => c.color.trim()).flatMap(c => sizesOf(c).map(size => ({color: c.color.trim(), hex: c.hex, size})))}); await api.setPriceThb(pid, thb && price > 0 ? price : null, thb ? old : null, thb ? cost : null, Math.round(price * k), old && Math.round(old * k)); await api.setImages(pid, imgs.slice(1)); await api.setColorImages(pid, Object.fromEntries(colors.filter(c => c.color.trim() && imgs.includes(c.img)).map(c => [c.color.trim(), c.img]))); if (clip !== (p?.video_url || '')) await api.setVideo(pid, clip) }, cut ? `บันทึกสินค้าแล้ว ตัดสต็อกของที่เอาออก ${cut} ชิ้น` : 'บันทึกสินค้าแล้ว');
  };
}

// สินค้าที่ลูกค้านิยม ใช้วางแผนการตลาดและสั่งของ (นับทุกออเดอร์ที่ไม่ยกเลิกในช่วงวันที่)
async function popular() {
  const [orders, prods] = await Promise.all([api.orders(), api.products()]);
  const day = t => new Date(t).toLocaleDateString('en-CA', {timeZone: 'Asia/Vientiane'});
  const by = new Map(prods.flatMap(p => p.variants.map(v => [v.id, p]))), rows = new Map(), sizes = new Map(), cats = new Map();
  const add = (m, k, n) => m.set(k, (m.get(k) || 0) + n);
  orders.filter(o => o.status !== 'cancelled' && day(o.created_at) >= A.from && day(o.created_at) <= A.to).forEach(o => o.items.forEach(i => {
    const p = by.get(i.variant_id); if (!p) return;
    add(rows, p, i.qty); add(sizes, i.size, i.qty); add(cats, p.category, i.qty);
  }));
  const rank = m => [...m].sort((a, b) => b[1] - a[1]);
  const bars = (m, name) => { const l = rank(m).slice(0, 6), max = l[0]?.[1] || 1; return l.map(([k, n]) => `<div class="hb"><span class="sm">${esc(name(k))}</span><span><i style="width:${n / max * 100}%"></i></span><span class="num sm">${n} ชิ้น</span></div>`).join('') || '<p class="mute">ยังไม่มีข้อมูล</p>' };
  const list = rank(rows).slice(0, 10).map(([p, n], k) => {
    const left = p.variants.filter(v => v.active).reduce((a, v) => a + v.stock, 0);
    return `<div class="pop"><b class="no">${k + 1}</b><span class="pic">${picture(p)}</span><div><b>${esc(p.name)}</b><div class="sm mute">${esc(p.code)} · สั่งแล้ว ${n} ชิ้น · เหลือ ${left}</div></div>${left <= +A.set.low_stock ? '<span class="tag r">ควรสั่งเพิ่ม</span>' : ''}</div>`;
  }).join('');
  return `<section class="panel"><h2>สินค้าขายดี</h2>${list || '<p class="mute">ยังไม่มีออเดอร์ในช่วงวันที่นี้</p>'}<p class="sm mute">นับจากออเดอร์ที่ไม่ยกเลิก รวมที่ยังไม่จ่าย</p></section>
    <div class="g2"><section class="panel"><h2>ไซซ์ที่ลูกค้าสั่งมาก</h2>${bars(sizes, k => 'ไซซ์ ' + k)}</section><section class="panel"><h2>หมวดที่ลูกค้านิยม</h2>${bars(cats, k => L.th[k] || k)}</section></div>`;
}

// เงินปลายทางที่ลูกค้าจ่ายแล้วแต่ขนส่งยังไม่โอนเข้าร้าน (ทุกวันที่)
function codHeld(orders) {
  const l = orders.filter(o => o.pay_status === 'collected' && o.status !== 'cancelled');
  return `<section class="panel stackv"><h2>เงิน COD ยังอยู่กับบริษัทขนส่ง</h2><div class="row sp"><span>${l.length} ออเดอร์ ลูกค้าจ่ายแล้ว ยังไม่โอนเข้าร้าน</span><b class="num">${fmt(l.reduce((a, o) => a + +o.total_lak, 0))}</b></div>
    ${l.map(o => `<div class="row sp"><span><b>${esc(o.no)}</b> · ${esc(o.customer_name)}<br><span class="sm mute">${esc([o.courier, o.tracking].filter(Boolean).join(' · ') || 'ไรเดอร์ร้าน')}${o.delivered_at ? ' · รับของ ' + when(o.delivered_at) : ''}</span><br><span class="sm"><b>${o.cod_requested_at ? 'แจ้งถอนแล้ว ' + when(o.cod_requested_at) + ' · รอบริษัทขนส่งโอน' : 'ยังไม่ได้แจ้งถอน'}</b></span></span><span class="num">${fmt(o.total_cur, o.currency)} ${o.cod_requested_at ? `<button class="small main" data-cod="${o.id}">รับยอดเงินแล้ว</button>` : `<button class="small" data-codreq="${o.id}">แจ้งถอนแล้ว</button>`}</span></div>`).join('')}
    <p class="sm mute">ขั้นตอน: กด "แจ้งถอนแล้ว" เมื่อขอถอนกับบริษัทขนส่ง แล้วกด "รับยอดเงินแล้ว" เมื่อเงินเข้าจริง จึงนับเป็นยอดขาย</p></section>`;
}

function codPaid(orders) {
  const l = orders.filter(o => o.pay_method === 'cod' && o.pay_status === 'paid' && o.paid_at).sort((a, b) => b.paid_at.localeCompare(a.paid_at)).slice(0, 30);
  return `<section class="panel stackv"><h2>เงิน COD ที่รับเข้าร้านแล้ว</h2>${l.map(o => { const by = [...(o.history || [])].reverse().find(e => e.p === 'paid')?.by;
    return `<div class="row sp"><span><b>${esc(o.no)}</b> · ${esc(o.customer_name)}<br><span class="sm mute">${esc([o.courier, o.tracking].filter(Boolean).join(' · ') || 'ไรเดอร์ร้าน')}${o.delivered_at ? '<br>ลูกค้ารับของ ' + when(o.delivered_at) : ''}</span>${o.cod_requested_at ? '<br><span class="sm mute">แจ้งถอน ' + when(o.cod_requested_at) + '</span>' : ''}<br><span class="sm"><b>ร้านรับเงิน ${when(o.paid_at)}</b>${by ? ' · ยืนยันโดย ' + esc(by) : ''}</span></span><b class="num">${fmt(o.total_cur, o.currency)}</b></div>` }).join('') || '<p class="mute">ยังไม่มีรายการ</p>'}</section>`;
}

async function viewReport() {
  A.from ||= today(-13); A.to ||= today();
  const r = await api.report(A.from, A.to), gross = r.sales - r.cogs, net = gross - r.expenses;
  const days = []; for (let d = new Date(A.from + 'T00:00:00Z'); days.length < 92 && d <= new Date(A.to + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) { const k = d.toISOString().slice(0, 10), x = r.by_day.find(y => y.d === k); days.push({d: k, v: +x?.v || 0, p: +x?.p || 0}) }
  const max = Math.max(1, ...days.map(d => d.v)), short = d => new Date(d + 'T00:00:00Z').toLocaleDateString('th-TH', {day: 'numeric', month: 'short', timeZone: 'UTC'});
  const bars = (list, name, val) => { const m = Math.max(1, ...list.map(val)); return list.map(x => `<div class="hb"><span class="sm">${esc(name(x))}</span><span><i style="width:${val(x) / m * 100}%"></i></span><span class="num sm">${fmt(val(x))}</span></div>`).join('') || '<p class="mute">ยังไม่มีข้อมูล</p>' };
  const pop = await popular(), held = await api.orders();
  page(`<h1>ยอดขายและกำไร</h1><div class="row">${[['วันนี้', today(), today()], ['7 วัน', today(-6), today()], ['14 วัน', today(-13), today()], ['เดือนนี้', today().slice(0, 8) + '01', today()]].map(([n, a, b]) => `<button class="small ${a === A.from && b === A.to ? 'on' : ''}" data-r="${a}|${b}">${n}</button>`).join('')}
    <input type="date" id="r-from" value="${A.from}" style="width:auto" aria-label="ตั้งแต่"><input type="date" id="r-to" value="${A.to}" style="width:auto" aria-label="ถึง"></div>
    <div class="figs num"><div>ยอดขาย<b>${fmt(r.sales)}</b><span class="sm mute">${r.orders} บิลที่รับเงินแล้ว</span></div><div>ต้นทุนสินค้า<b>${fmt(r.cogs)}</b><span class="sm mute">กำไรขั้นต้น ${fmt(gross)}</span></div><div>ค่าใช้จ่าย<b>${fmt(r.expenses)}</b></div><div class="net">กำไรสุทธิ<b>${fmt(net)}</b><span class="sm">ประมาณ ${money(net, A.set, 'THB')} / ${money(net, A.set, 'USD')}</span></div></div>
    ${codHeld(held)}
    ${codPaid(held)}
    ${pop}
    <p class="sm">รอรับเงินอีก <b>${fmt(r.receivable)}</b> · มูลค่าสต็อกตามต้นทุน <b>${fmt(r.stock_value)}</b></p>
    <section class="panel"><h2>ยอดขายรายวัน (กีบ)</h2><p class="tip sm" id="tip">สูงสุด ${fmt(Math.max(0, ...days.map(d => d.v)))} · ชี้หรือแตะแท่งเพื่อดูยอดและกำไรขั้นต้น</p><div class="days">${days.map(d => `<span tabindex="0" data-tip="${short(d.d)}: ขาย ${fmt(d.v)} กำไรขั้นต้น ${fmt(d.p)}" aria-label="${short(d.d)} ${fmt(d.v)}"><i style="height:${d.v / max * 100}%"></i></span>`).join('')}</div><div class="row sp sm mute"><span>${short(days[0]?.d || A.from)}</span><span>${short(days.at(-1)?.d || A.to)}</span></div></section>
    <div class="g2"><section class="panel"><h2>ช่องทางขาย</h2>${bars(r.by_channel, x => CH[x.k] + ' (' + x.n + ')', x => +x.v)}</section><section class="panel"><h2>ค่าใช้จ่ายตามหมวด</h2>${bars(r.by_expense, x => x.k, x => +x.v)}</section>
    <section class="panel"><h2>เงินที่รับตามสกุล</h2>${r.by_currency.map(x => `<div class="row sp"><span>${{LAK: 'กีบ', THB: 'บาท', USD: 'ดอลลาร์'}[x.k]} (${x.n} บิล)</span><b class="num">${fmt(x.v, x.k)}</b></div>`).join('') || '<p class="mute">ยังไม่มีข้อมูล</p>'}</section></div>
    <section class="panel"><h2>ยอดขายและกำไรรายรุ่น</h2><div class="scroll"><table><tr><th>รุ่น</th><th class="num">ชิ้น</th><th class="num">ยอดขาย</th><th class="num">กำไร</th></tr>${r.top.map(x => `<tr><td>${esc(x.name)}</td><td class="num">${x.qty}</td><td class="num">${fmt(x.sales)}</td><td class="num">${fmt(x.profit)}</td></tr>`).join('')}</table></div><p class="sm mute">ยอดขายรายรุ่นยังไม่หักส่วนลดท้ายบิล</p></section>`);
  $$('[data-codreq]').forEach(b => b.onclick = () => { const o = held.find(o => o.id === +b.dataset.codreq); confirmDlg(`บันทึกว่าแจ้งถอนเงิน ${fmt(o.total_cur, o.currency)} ของ ${o.no} กับบริษัทขนส่งแล้ว`, () => api.requestCod(o.id)) });
  $$('[data-cod]').forEach(b => b.onclick = () => { const o = held.find(o => o.id === +b.dataset.cod); confirmDlg(`ยืนยันว่าได้รับเงิน ${fmt(o.total_cur, o.currency)} ของ ${o.no}`, () => api.confirmPay(o.id)) });
  $$('[data-r]').forEach(b => b.onclick = () => { [A.from, A.to] = b.dataset.r.split('|'); viewReport() });
  for (const k of ['from', 'to']) $('#r-' + k).onchange = e => { if (!e.target.value) return; A[k] = e.target.value; if (A.from > A.to) A.from = A.to = e.target.value; viewReport() };
  $$('[data-tip]').forEach(s => s.onpointerenter = s.onfocus = s.onclick = () => $('#tip').textContent = s.dataset.tip);
}

// จัดกลุ่มยอดขาย ต้นทุน รายจ่าย ตามวัน สัปดาห์ (เริ่มวันจันทร์) เดือน ปี
const PER = {d: ['รายวัน', 31], w: ['รายสัปดาห์', 26], m: ['รายเดือน', 24], y: ['รายปี', 10]};
const perKey = (d, g) => { if (g === 'm') return d.slice(0, 7); if (g === 'y') return d.slice(0, 4); if (g === 'd') return d; const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); return x.toISOString().slice(0, 10) };
function periods(rep, exp, g) {
  const m = new Map(), at = d => { const k = perKey(d, g); if (!m.has(k)) m.set(k, {k, sales: 0, cogs: 0, exp: 0}); return m.get(k) };
  rep.by_day.forEach(x => { const r = at(x.d); r.sales += +x.v; r.cogs += +x.v - +x.p });
  exp.forEach(e => at(e.spent_on).exp += +e.amount_lak);
  return [...m.values()].sort((a, b) => b.k.localeCompare(a.k)).map(r => ({...r, net: r.sales - r.cogs - r.exp}));
}
const perName = (k, g) => { if (g === 'y') return 'ปี ' + k; const d = new Date((g === 'm' ? k + '-01' : k) + 'T00:00:00Z'), s = d.toLocaleDateString('th-TH-u-ca-gregory', {timeZone: 'UTC', day: g === 'm' ? undefined : 'numeric', month: 'short', year: 'numeric'}); return g === 'w' ? 'สัปดาห์ ' + s : s };

async function viewExpenses() {
  A.mf ||= today().slice(0, 8) + '01'; A.mt ||= today();
  A.per ||= 'd';
  const since = (+today().slice(0, 4) - 9) + '-01-01';
  const [list, orders, rep, all, allExp] = await Promise.all([api.expenses(A.mf, A.mt), api.orders(), api.report(A.mf, A.mt), api.report(since, today()), api.allExpenses(since, today())]);
  const rows = periods(all, allExp, A.per).slice(0, PER[A.per][1]);
  const day = t => new Date(t).toLocaleDateString('en-CA', {timeZone: TZ});
  const inc = orders.filter(o => o.pay_status === 'paid' && o.status !== 'cancelled' && o.paid_at && day(o.paid_at) >= A.mf && day(o.paid_at) <= A.mt).sort((a, b) => b.paid_at.localeCompare(a.paid_at));
  const sum = (l, f) => l.reduce((a, x) => a + +f(x), 0), tin = sum(inc, o => o.total_lak), tout = sum(list, e => e.amount_lak);
  const groups = (l, key, val) => { const m = new Map(); l.forEach(x => m.set(key(x), (m.get(key(x)) || 0) + +val(x))); return [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="row sp"><span>${esc(k)}</span><b class="num">${fmt(v)}</b></div>`).join('') || '<p class="mute">ยังไม่มีข้อมูล</p>' };
  const how = o => o.pay_method === 'cod' ? 'COD ' + (o.courier || 'ไรเดอร์ร้าน') : METHOD[o.pay_method] || o.pay_method;
  page(`<h1>รายรับรายจ่าย</h1><div class="row">${[['วันนี้', today(), today()], ['7 วัน', today(-6), today()], ['เดือนนี้', today().slice(0, 8) + '01', today()]].map(([n, a, b]) => `<button class="small ${a === A.mf && b === A.mt ? 'on' : ''}" data-m="${a}|${b}">${n}</button>`).join('')}
    <input type="date" id="m-from" value="${A.mf}" style="width:auto" aria-label="ตั้งแต่"><input type="date" id="m-to" value="${A.mt}" style="width:auto" aria-label="ถึง"></div>
    <div class="figs num"><div>ยอดขาย (เงินเข้า)<b>${fmt(rep.sales)}</b><span class="sm mute">${rep.orders} บิล</span></div><div>ต้นทุนสินค้า<b>${fmt(rep.cogs)}</b></div><div>รายจ่าย<b>${fmt(rep.expenses)}</b><span class="sm mute">${list.length} รายการ</span></div><div class="net">รายรับสุทธิ<b>${fmt(rep.sales - rep.cogs - rep.expenses)}</b><span class="sm">หักต้นทุนและรายจ่ายแล้ว</span></div></div>
    <section class="panel stackv"><h2>สรุปรายรับสุทธิ (เก็บไว้ยื่นภาษี)</h2><div class="row">${Object.entries(PER).map(([k, [n]]) => `<button class="small ${k === A.per ? 'on' : ''}" data-per="${k}">${n}</button>`).join('')}<button class="small main" id="tax">ดาวน์โหลด (Excel)</button></div>
      <div class="scroll"><table><tr><th>ช่วง</th><th class="num">สุทธิ</th><th class="num">ยอดขาย</th><th class="num">ต้นทุน</th><th class="num">รายจ่าย</th></tr>${rows.map(r => `<tr><td class="sm">${perName(r.k, A.per)}</td><td class="num b">${fmt(r.net)}</td><td class="num">${fmt(r.sales)}</td><td class="num">${fmt(r.cogs)}</td><td class="num">${fmt(r.exp)}</td></tr>`).join('') || '<tr><td colspan="5" class="mute">ยังไม่มีข้อมูล</td></tr>'}</table></div>
      <p class="sm mute">หน่วยเป็นกีบ นับตามวันที่ร้านกดรับเงิน ตัวเลขนี้เป็นสรุปของร้าน ก่อนยื่นภาษีให้นักบัญชีตรวจว่าต้องใช้ตัวไหน</p></section>
    <div class="g2"><section class="panel stackv"><h2>รายรับมาจากไหน</h2>${groups(inc, how, o => o.total_lak)}</section><section class="panel stackv"><h2>รายจ่ายมีอะไรบ้าง</h2>${groups(list, e => e.category, e => e.amount_lak)}</section></div>
    <section class="panel stackv"><h2>รายการเงินเข้า</h2>${inc.slice(0, 100).map(o => `<div class="row sp"><span><b>${esc(o.no)}</b> · ${esc(o.customer_name || CH[o.channel])}<br><span class="sm mute">${when(o.paid_at)} · ${esc(how(o))}</span></span><b class="num">+${fmt(o.total_cur, o.currency)}</b></div>`).join('') || '<p class="mute">ยังไม่มีรายรับในช่วงนี้</p>'}<p class="sm mute">รายรับเข้ามาเองเมื่อกดรับเงินของออเดอร์ หรือขายหน้าร้าน</p></section>
    <form class="panel stackv" id="ex"><h2>บันทึกรายจ่าย</h2><div class="g2"><label class="f">วันที่<input type="date" name="spent_on" id="e-d" required value="${today()}"></label><label class="f">หมวด<select name="category" id="e-c">${['ค่าโฆษณา', 'ค่าส่ง', 'ถุงและกล่อง', 'ค่าเช่าร้าน', 'ค่าน้ำไฟเน็ต', 'เงินเดือน', 'อื่น ๆ'].map(x => `<option>${x}</option>`).join('')}</select></label><label class="f">จำนวนเงิน<input type="number" name="amount" id="e-a" min="0.01" step="any" required></label><label class="f">สกุลเงิน<select name="currency" id="e-u">${opts({LAK: 'กีบ', THB: 'บาท', USD: 'ดอลลาร์'})}</select></label><label class="f">จ่ายค่าอะไร<input name="note" id="e-n"></label></div><p class="sm mute">ค่าซื้อสินค้าเข้าร้านไม่ต้องใส่ที่นี่ ระบบหักเป็นต้นทุนสินค้าให้แล้วตอนขายได้</p><p class="err"></p><div><button class="main">บันทึกรายจ่าย</button></div></form>
    <section class="panel stackv"><h2>รายการรายจ่าย</h2>${list.map(e => `<div class="row sp"><span><b>${esc(e.category)}</b><br><span class="sm mute">${esc(e.spent_on)}${e.note ? ' · ' + esc(e.note) : ''}${e.by_name ? ' · ' + esc(e.by_name) : ''}</span></span><span class="num"><b>-${fmt(e.amount, e.currency)}</b> <button class="small danger" data-del="${e.id}">ลบ</button></span></div>`).join('') || '<p class="mute">ยังไม่มีรายจ่ายในช่วงนี้</p>'}</section>`);
  $$('[data-per]').forEach(b => b.onclick = async () => { A.per = b.dataset.per; const y = scrollY; await viewExpenses(); scrollTo(0, y) });
  $('#tax').onclick = () => {
    const out = [['ช่วง', 'ยอดขาย(กีบ)', 'ต้นทุน(กีบ)', 'รายจ่าย(กีบ)', 'รายรับสุทธิ(กีบ)'], ...periods(all, allExp, A.per).map(r => [r.k, r.sales, r.cogs, r.exp, r.net])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + out.map(r => r.join(',')).join('\n')], {type: 'text/csv'})); a.download = `income-${A.per}-${today()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $$('[data-m]').forEach(b => b.onclick = () => { [A.mf, A.mt] = b.dataset.m.split('|'); viewExpenses() });
  for (const [k, key] of [['from', 'mf'], ['to', 'mt']]) $('#m-' + k).onchange = e => { if (!e.target.value) return; A[key] = e.target.value; if (A.mf > A.mt) A.mf = A.mt = e.target.value; viewExpenses() };
  $('#ex').onsubmit = e => { e.preventDefault(); const f = formData(e.target); act(e.submitter, () => api.addExpense({...f, amount: +f.amount})) };
  $$('[data-del]').forEach(b => b.onclick = () => confirmDlg('ลบรายจ่ายรายการนี้', () => api.delExpense(+b.dataset.del)));
}

// เบอร์ลาว/ไทย ให้เป็นรูปแบบที่ WhatsApp ใช้
function waNumber(phone) {
  const n = String(phone).replace(/\D/g, '').replace(/^00/, '');
  return /^0(20|30)\d{7,8}$/.test(n) ? '856' + n.slice(1) : /^0[689]\d{8}$/.test(n) ? '66' + n.slice(1) : /^(20|30)\d{8}$/.test(n) ? '856' + n : n;
}
// แจ้งของใหม่/ส่วนลดให้ลูกค้าที่เคยซื้อประเภทและไซซ์ตรงกัน กดส่งทีละคน
function newsPanel(list, orders, prods, vip) {
  const sell = prods.filter(p => p.active && +p.price_lak > 0 && p.variants.some(v => v.active && v.stock > 0)).sort((a, b) => b.id - a.id);
  const box = $('#news');
  if (!sell.length) { box.innerHTML = '<h2>แจ้งข่าวลูกค้า</h2><p class="mute">ยังไม่มีสินค้าที่มีราคาและมีของในสต็อก</p>'; return }
  const byVariant = new Map(prods.flatMap(p => p.variants.map(v => [v.id, p])));
  const bought = new Map(); // เบอร์ -> [หมวด, ไซซ์]
  orders.filter(o => o.status !== 'cancelled').forEach(o => (o.items || []).forEach(i => { const p = byVariant.get(i.variant_id); if (p) bought.set(o.phone, [...(bought.get(o.phone) || []), [p.category, i.size]]) }));
  const link = p => `${location.origin}${location.pathname}#p-${p.id}`;
  const text = p => `สวัสดีค่ะคุณ {ชื่อ} ${p.old_price_lak ? 'รุ่นที่คุณน่าจะชอบลดราคาแล้ว' : 'มีรุ่นใหม่ที่คุณน่าจะชอบ'}: ${p.name} ราคา ${isThb(p) ? fmt(p.price_thb, 'THB') : fmt(p.price_lak)} มีไซซ์ {ไซซ์}\nดูได้ที่ ${link(p)}\nหากไม่ต้องการรับข่าว ตอบกลับได้เลยค่ะ`;
  // โหลดรูปไว้ก่อน มือถือให้แชร์ได้เฉพาะตอนที่กดปุ่มทันที
  let files = [], own = [], turn = 0;
  const canShare = !!navigator.canShare?.({files: [new File([''], 'a.jpg', {type: 'image/jpeg'})]});
  box.innerHTML = `<h2>แจ้งของใหม่ / ส่วนลดให้ลูกค้า</h2>
    <label class="f">สินค้าที่จะแจ้ง<select id="nw-p">${sell.map(p => `<option value="${p.id}">${esc(p.code)} ${esc(p.name)}</option>`).join('')}</select></label>
    <div class="thumbs" id="nw-pics"></div><label class="f">ใช้รูปอื่นแทน เลือกจากมือถือได้หลายรูป<input type="file" id="nw-img" accept="image/*" multiple></label>
    <label class="c"><input type="checkbox" id="nw-vip" checked> เฉพาะลูกค้าประจำ (สั่ง 3 ครั้งขึ้นไป)</label>
    <label class="c"><input type="checkbox" id="nw-fit" checked> เฉพาะคนที่เคยซื้อประเภทนี้และมีไซซ์ของเขา</label>
    <label class="f">ข้อความ (แก้ได้ {ชื่อ} และ {ไซซ์} ระบบใส่ให้ทีละคน)<textarea id="nw-t" rows="6"></textarea></label><div id="nw-l" class="stackv"></div>`;
  const draw = () => {
    const p = sell.find(p => p.id === +$('#nw-p').value), have = uniq(p.variants.filter(v => v.active && v.stock > 0).map(v => v.size)).sort(sizeSort);
    const sent = mem.get('lbl-sent', {});
    const rows = list.map(c => { const mine = uniq((bought.get(c.phone) || []).filter(([cat, s]) => cat === p.category && have.includes(s)).map(x => x[1])); return {c, mine} })
      .filter(x => (!$('#nw-vip').checked || vip(x.c)) && (!$('#nw-fit').checked || x.mine.length));
    $('#nw-l').innerHTML = `<p class="sm">พบ <b>${rows.length}</b> คน</p>` + rows.slice(0, 100).map(({c, mine}) => {
      const msg = $('#nw-t').value.replaceAll('{ชื่อ}', c.name || '').replaceAll('{ไซซ์}', (mine.length ? mine : have).join(', ')), key = `${p.id}:${c.phone}`;
      return `<div class="row sp nw"><span><b>${esc(c.name || c.phone)}</b><br><span class="sm mute">${esc(c.phone)}${mine.length ? ' · ไซซ์ ' + esc(mine.join(', ')) : ''}${sent[key] ? ' · เปิดส่งแล้ว ' + esc(sent[key]) : ''}</span></span><span class="row">${canShare ? `<button type="button" class="small main" data-share="${esc(msg)}" data-key="${esc(key)}">ส่งรูป + ข้อความ</button>` : ''}<button type="button" class="small" data-copy="${esc(msg)}" data-key="${esc(key)}">คัดลอกไปส่งในเพจ</button><a class="wa" data-key="${esc(key)}" href="https://wa.me/${waNumber(c.phone)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">ส่ง WhatsApp</a></span></div>`;
    }).join('');
    const done = key => { mem.set('lbl-sent', {...mem.get('lbl-sent', {}), [key]: today()}); setTimeout(draw, 300) };
    $$('#nw-l .wa').forEach(a => a.onclick = () => done(a.dataset.key));
    $$('#nw-l [data-share]').forEach(b => b.onclick = () => {
      if (!files.length) return toast('รูปยังโหลดไม่เสร็จ กดอีกครั้ง');
      navigator.clipboard?.writeText(b.dataset.share).catch(() => {}); // บางแอปรับแต่รูป จึงคัดลอกข้อความไว้ให้วาง
      navigator.share({files, text: b.dataset.share}).then(() => done(b.dataset.key), e => { if (e.name !== 'AbortError') toast('ส่งรูปไม่ได้ในเครื่องนี้') });
    });
    $$('#nw-l [data-copy]').forEach(b => b.onclick = () => navigator.clipboard?.writeText(b.dataset.copy).then(() => { toast('คัดลอกแล้ว ไปวางในแชตเพจได้เลย'); done(b.dataset.key) }, () => toast('คัดลอกไม่ได้')));
  };
  const load = async () => {
    const p = sell.find(p => p.id === +$('#nw-p').value), mine = ++turn; files = [];
    const urls = own.length ? own.map(f => URL.createObjectURL(f)) : [p.image_url, ...(p.images || [])].filter(imgUrl).slice(0, 1);
    $('#nw-pics').innerHTML = urls.map(u => `<span class="th"><img src="${own.length ? u : imgUrl(u)}" alt="รูปที่จะส่ง" style="width:96px;height:120px;object-fit:cover;border-radius:8px"></span>`).join('');
    try {
      const got = own.length ? own : await Promise.all(urls.map(async (u, i) => { const r = await fetch(u); if (!r.ok) throw 0; return new File([await r.blob()], `${p.code}-${i + 1}.jpg`, {type: 'image/jpeg'}) }));
      if (mine === turn) files = got;
    } catch { toast('โหลดรูปสินค้าไม่ได้ เลือกรูปจากมือถือแทนได้') }
  };
  const pick = () => { $('#nw-t').value = text(sell.find(p => p.id === +$('#nw-p').value)); own = []; $('#nw-img').value = ''; load(); draw() };
  $('#nw-img').onchange = e => { own = [...e.target.files].slice(0, 5); load() };
  $('#nw-p').onchange = pick; $('#nw-vip').onchange = $('#nw-fit').onchange = draw; $('#nw-t').oninput = draw; pick();
}
async function viewCustomers() {
  const [list, types, orders, prods] = await Promise.all([api.customers(), api.voucherTypes(), api.orders(), api.products()]), vip = c => c.orders >= 3;
  const vline = v => `<div class="row sp sm"><span>${esc(v.code)} · ${+v.amount_lak ? fmt(v.amount_lak) : 'ของขวัญ'}${v.note ? ' · ' + esc(v.note) : ''}<br><span class="mute">${v.used_no ? 'ใช้แล้ว ' + esc(v.used_no) : !v.active ? 'ยกเลิกแล้ว' : v.expires < today() ? 'หมดอายุ' : 'ใช้ได้ถึง ' + esc(v.expires)}</span></span>${is('owner', 'sales') && v.active && !v.used_no ? `<button class="small danger" data-vx="${v.id}">ยกเลิก</button>` : ''}</div>`;
  page(`<div class="row sp"><h1>ลูกค้า ${list.length} คน</h1><input id="cq" type="search" style="max-width:280px" placeholder="ค้นหาชื่อหรือเบอร์" aria-label="ค้นหา" value="${esc(A.cq || '')}"></div>
    <p class="sm">ลูกค้าประจำ (สั่ง 3 ครั้งขึ้นไป) <b>${list.filter(vip).length}</b> คน · เรียงตามยอดซื้อที่จ่ายแล้ว</p>
    ${is('owner') ? '<div><button class="small" id="csv">ดาวน์โหลดรายชื่อ (Excel)</button></div>' : ''}<section class="panel stackv" id="news"></section><section class="panel stackv"><h2>บัตรส่วนลดและของขวัญของร้าน</h2>${types.map(v => `<div class="row sp"><span><b>${esc(v.title)}</b><br><span class="sm mute">${+v.amount_lak ? 'ส่วนลด ' + fmt(v.amount_lak) : 'ของขวัญ'} · ใช้ได้ ${v.days} วัน</span></span><button class="small danger" data-vt="${v.id}">ลบ</button></div>`).join('') || '<p class="mute">ยังไม่มีแบบบัตร เพิ่มด้านล่างได้เลย</p>'}
      <form class="stackv" id="vt"><div class="g2"><label class="f">จะมอบอะไร<input name="title" id="vt-t" required minlength="2" maxlength="120" placeholder="เช่น ส่วนลดลูกค้าประจำ หรือ กระเป๋าฟรี 1 ใบ"></label><label class="f">ส่วนลด (กีบ) ถ้าเป็นของขวัญใส่ 0<input type="number" name="amount" id="vt-a" min="0" step="1000" value="0" required></label><label class="f">ใช้ได้กี่วัน<input type="number" name="days" id="vt-d" min="1" max="730" value="30" required></label></div><p class="err"></p><div><button class="main">+ เพิ่มแบบบัตร</button></div></form></section>
    <div class="ords" id="cl2"></div>`);
  newsPanel(list.filter(c => c.phone), orders, prods, vip);
  $('#vt').onsubmit = e => { e.preventDefault(); const f = formData(e.target); act(e.submitter, () => api.addVoucherType(f.title, +f.amount, +f.days)) };
  $$('[data-vt]').forEach(b => b.onclick = () => confirmDlg('ลบแบบบัตรนี้ (บัตรที่ให้ลูกค้าไปแล้วยังใช้ได้)', () => api.removeVoucherType(+b.dataset.vt)));
  const draw = () => {
    const q = (A.cq || '').toLowerCase();
    $('#cl2').innerHTML = list.filter(c => `${c.name} ${c.phone}`.toLowerCase().includes(q)).slice(0, 200).map(c => `<article class="panel stackv"><div class="row sp"><b>${esc(c.name || '(ไม่มีชื่อ)')}</b>${vip(c) ? '<span class="tag g">ลูกค้าประจำ</span>' : ''}</div>
      <div><a href="tel:${esc(c.phone)}">${esc(c.phone)}</a>${c.address ? `<div class="sm mute">${esc(c.address)}</div>` : ''}</div>
      <div class="sm">สั่ง <b>${c.orders}</b> ครั้ง · ${c.pieces} ชิ้น · ซื้อรวม <b>${fmt(c.spent)}</b>${c.last_at ? `<div class="mute">ล่าสุด ${when(c.last_at)}</div>` : ''}</div>
      ${c.vouchers.map(vline).join('')}
      ${c.id ? (is('owner', 'sales') ? `<div><button class="small main" data-gift="${c.id}">ให้บัตรส่วนลด</button></div>` : '') : '<div class="sm mute">ยังไม่มีบัญชีในเว็บ ให้บัตรส่วนลดไม่ได้</div>'}</article>`).join('') || '<p class="empty">ยังไม่มีข้อมูลลูกค้า</p>';
    $$('[data-gift]').forEach(b => b.onclick = () => giftDlg(list.find(c => c.id === +b.dataset.gift), types));
    $$('[data-vx]').forEach(b => b.onclick = () => confirmDlg('ยกเลิกบัตรส่วนลดใบนี้', () => api.cancelVoucher(+b.dataset.vx)));
  };
  $('#cq').oninput = e => { A.cq = e.target.value; draw() }; draw();
  if ($('#csv')) $('#csv').onclick = () => {
    const cell = x => `"${String(x ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
    const rows = [['ชื่อ', 'เบอร์โทร', 'ที่อยู่', 'จำนวนครั้ง', 'จำนวนชิ้น', 'ยอดซื้อ(กีบ)', 'สั่งล่าสุด'], ...list.map(c => [c.name, c.phone, c.address, c.orders, c.pieces, c.spent, c.last_at?.slice(0, 10)])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\n')], {type: 'text/csv'})); a.download = 'customers.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
function giftDlg(c, types = []) {
  const d = dialog(`${head('บัตรส่วนลดให้ ' + c.name)}<form class="stackv" id="gf">${types.length ? `<label class="f">เลือกแบบบัตร<select id="g-t"><option value="">กำหนดเอง</option>${types.map(v => `<option value="${v.id}">${esc(v.title)}</option>`).join('')}</select></label>` : ''}<label class="f">ส่วนลด (กีบ) ของขวัญใส่ 0<input type="number" name="amount" id="g-a" min="0" step="1000" required></label><label class="f">ใช้ได้กี่วัน<input type="number" name="days" id="g-d" min="1" max="730" value="30" required></label><label class="f">ข้อความ<input name="note" id="g-n" value="ขอบคุณลูกค้าประจำ"></label><p class="err"></p><button class="main">ให้บัตร</button></form>`, true);
  if ($('#g-t', d)) $('#g-t', d).onchange = e => { const v = types.find(v => v.id === +e.target.value); if (!v) return; $('#g-a', d).value = +v.amount_lak; $('#g-d', d).value = v.days; $('#g-n', d).value = v.title };
  $('#gf', d).onsubmit = e => { e.preventDefault(); const f = formData(e.target); act(e.submitter, () => api.giveVoucher(c.id, +f.amount, +f.days, f.note)) };
}

async function viewTeam() {
  const list = await api.staff();
  page(`<h1>ทีมงาน</h1><p>ให้พนักงานกด "พนักงานใหม่ สมัครบัญชี" ที่หน้าเข้าสู่ระบบก่อน แล้วชื่อจะขึ้นที่นี่ให้เลือกตำแหน่ง</p><div class="ords">${list.map(s => `<form class="panel stackv" data-u="${esc(s.user_id)}"><b>${esc(s.email)}</b><label class="f">ชื่อ<input name="name" value="${esc(s.name)}" id="t-n-${esc(s.user_id)}"></label><label class="f">ตำแหน่ง<select name="role" id="t-r-${esc(s.user_id)}">${opts({...ROLES, pending: 'ยังไม่ให้เข้าใช้'}, s.role)}</select></label><div>${s.role === 'pending' ? '<span class="tag p">รออนุมัติ</span> ' : ''}<button class="small">บันทึก</button></div></form>`).join('')}</div>
    <form class="panel stackv" id="cpin"><h2>ลูกค้าลืมรหัส</h2><div class="g2"><label class="f">เบอร์โทรลูกค้า<input name="phone" id="cp-ph" type="tel" required></label><label class="f">รหัสใหม่ (อย่างน้อย 6 ตัว)<input name="pin" id="cp-pin" required minlength="6" maxlength="60"></label></div><button>ตั้งรหัสใหม่ให้ลูกค้า</button></form>
    <section class="panel"><h2>แต่ละตำแหน่งทำอะไรได้</h2><div class="scroll"><table><tr><th>ตำแหน่ง</th><th>ทำได้</th></tr>${[['เจ้าของ', 'ทุกอย่าง รวมถึงต้นทุน กำไร ตั้งค่า และกำหนดตำแหน่ง'], ['แอดมินขาย', 'ออเดอร์ ขายหน้าร้านและเพจ รับเงิน จัดการสินค้า ไม่เห็นต้นทุน'], ['พนักงานสต็อก', 'รับของ นับสต็อก แพ็กและส่งออก ไม่เห็นต้นทุน'], ['บัญชี', 'ดูออเดอร์ รับยอดเงิน ค่าใช้จ่าย ต้นทุน กำไร เรตเงิน'], ['พนักงานส่ง', 'เห็นเฉพาะงานส่งของตัวเอง กดส่งถึงแล้ว']].map(([a, b]) => `<tr><td class="b">${a}</td><td>${b}</td></tr>`).join('')}</table></div></section>`);
  $('#cpin').onsubmit = e => { e.preventDefault(); const d = formData(e.target); act(e.submitter, () => api.setPin(d.phone, d.pin), 'ตั้งรหัสใหม่แล้ว') };
  $$('[data-u]').forEach(f => f.onsubmit = e => { e.preventDefault(); const d = formData(f); act(e.submitter, () => api.setStaff(f.dataset.u, d.name, d.role)) });
}

async function viewSettings() {
  const s = A.set, o = is('owner');
  const num = (k, n, extra = '') => `<label class="f">${n}<input type="number" name="${k}" id="set-${k}" min="0" step="any" required value="${+s[k]}" ${extra}></label>`;
  const txt = (k, n) => `<label class="f">${n}<input name="${k}" id="set-${k}" value="${esc(s[k])}"></label>`;
  const area = (k, n) => `<label class="f">${n}<textarea name="${k}" id="set-${k}">${esc(s[k])}</textarea></label>`;
  page(`<h1>ตั้งค่า</h1><form class="panel stackv" id="st"><h2>อัตราแลกเปลี่ยน</h2><div class="g2">${num('thb_lak', '1 บาท = กี่กีบ', 'min="1"')}${num('usd_lak', '1 ดอลลาร์ = กี่กีบ', 'min="1"')}</div><p class="sm mute">ใช้กับออเดอร์ใหม่เท่านั้น บิลเก่าเก็บเรตเดิมไว้</p>
    ${o ? `<h2>ค่าส่งและสต็อก</h2><div class="g2">${num('shipping_lak', 'ค่าส่ง (กีบ)')}${num('free_ship_lak', 'ซื้อครบเท่านี้ส่งฟรี (0 = ไม่มี)')}${num('low_stock', 'เตือนเมื่อเหลือไม่เกิน (ชิ้น)', 'step="1"')}</div><h2>ข้อมูลร้านที่ลูกค้าเห็น</h2><div class="g2">${txt('phone', 'เบอร์โทร')}${txt('whatsapp', 'เบอร์ WhatsApp (ขึ้นต้น 856)')}${txt('facebook', 'ลิงก์เพจ Facebook (https://...)')}</div>${area('address', 'ที่ตั้งร้าน')}${area('bank_info', 'บัญชีธนาคารรับโอน (ลูกค้าเห็นหลังสั่ง)')}` : ''}<p class="err"></p><div><button class="main">บันทึกการตั้งค่า</button></div></form>`);
  if (o) {
    $('#st').insertAdjacentHTML('afterend', `<section class="panel stackv"><h2>QR รับเงินของร้าน</h2><p class="sm mute">ลูกค้าที่เลือกโอนก่อนจะเห็น QR นี้ และต้องแนบสลิป</p>${imgUrl(s.qr_url) ? `<img class="qr" src="${imgUrl(s.qr_url)}" alt="QR">` : '<p class="err">ยังไม่ได้ใส่ QR</p>'}<label class="f">เลือกรูป QR<input type="file" id="qr-f" accept="image/*"></label></section>`);
    $('#qr-f').onchange = e => e.target.files[0] && busy(e.target, async () => { await api.setQr(await api.upload(await shrink(e.target.files[0]))); await reload(); toast('บันทึก QR แล้ว') });
  }
  if (o) await notifyPanel();
  $('#st').onsubmit = e => { e.preventDefault(); const f = formData(e.target); for (const k of ['thb_lak', 'usd_lak', 'shipping_lak', 'free_ship_lak', 'low_stock']) if (k in f) f[k] = +f[k]; act(e.submitter, () => api.saveSettings(f)) };
}
async function notifyPanel(pick) {
  const n = await api.getNotify(), ch = pick || n.channel || 'whatsapp', wa = ch === 'whatsapp', same = ch === (n.channel || 'whatsapp');
  $('#nt')?.remove();
  $('#st').insertAdjacentHTML('afterend', `<form class="panel stackv" id="nt"><h2>ส่งสรุปรายรับทุกวัน</h2>
    <label class="f">ส่งทาง<select id="nt-ch"><option value="whatsapp"${wa ? ' selected' : ''}>WhatsApp</option><option value="line"${wa ? '' : ' selected'}>LINE</option></select></label>
    ${wa ? `<ol class="sm"><li>บันทึกเบอร์ <b>+34 610 06 85 06</b> (บอท CallMeBot) ไว้ในมือถือ</li><li>ส่งข้อความนี้ให้เบอร์นั้นทาง WhatsApp: <b>I allow callmebot to send me messages</b></li><li>บอทจะตอบรหัส apikey กลับมา (ถ้าเกิน 2 นาทีไม่ตอบ ให้ลองใหม่พรุ่งนี้)</li><li>ใส่เบอร์ของคุณและ apikey ด้านล่าง กดบันทึก แล้วกดส่งทดสอบ</li></ol><p class="sm mute">CallMeBot เป็นบริการฟรีของบุคคลภายนอก สำหรับใช้ส่วนตัว ข้อความสรุปยอดจะผ่านระบบของเขา</p>`
    : `<ol class="sm"><li>เปิด <a href="https://manager.line.biz" target="_blank" rel="noopener">manager.line.biz</a> สร้างบัญชีทางการ แล้วเปิดใช้ Messaging API</li><li>เปิด <a href="https://developers.line.biz/console/" target="_blank" rel="noopener">LINE Developers</a> กดออก Channel access token และเพิ่มบัญชีนั้นเป็นเพื่อน</li><li>แท็บ Basic settings คัดลอก "Your user ID"</li><li>วางสองค่าด้านล่าง กดบันทึก แล้วกดส่งทดสอบ</li></ol>`}
    <label class="f">${wa ? 'เบอร์ WhatsApp ของคุณ (ขึ้นต้น +856)' : 'Your user ID'}<input id="nt-u" name="user" autocomplete="off" value="${same ? esc(n.line_user) : ''}" placeholder="${wa ? '+85620XXXXXXXX' : 'U...'}" required></label>
    <label class="f">${wa ? 'apikey' : 'Channel access token'}<input type="password" id="nt-t" name="token" autocomplete="off" placeholder="${same && n.has_token ? 'บันทึกไว้แล้ว เว้นว่างถ้าไม่เปลี่ยน' : ''}"></label>
    <label class="f">ส่งเวลา (เวลาเวียงจันทน์)<select id="nt-h" name="hour">${Array.from({length: 24}, (_, h) => `<option value="${h}"${h === n.hour ? ' selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('')}</select></label>
    <label class="row"><input type="checkbox" id="nt-on" style="width:auto"${n.enabled || !n.has_token ? ' checked' : ''}> เปิดส่งอัตโนมัติ</label>
    ${n.last_code && n.last_code >= 300 ? `<p class="sm err">ส่งล่าสุดไม่สำเร็จ (${n.last_code}) ตรวจเบอร์และรหัส</p>` : ''}
    <p class="err" role="alert"></p><div class="row"><button class="main">บันทึก</button><button type="button" id="nt-test">ส่งทดสอบ</button></div></form>`);
  $('#nt-ch').onchange = e => notifyPanel(e.target.value);
  $('#nt').onsubmit = e => { e.preventDefault(); const f = formData(e.target); act(e.submitter, () => api.setNotify(ch, f.token || '', f.user.trim(), +f.hour, $('#nt-on').checked)) };
  $('#nt-test').onclick = e => busy(e.target, async () => { await api.testNotify(); toast('สั่งส่งแล้ว ดูในแชตของคุณ') });
}
const VIEWS = {orders: viewOrders, jobs: viewJobs, pos: viewPos, stock: viewStock, products: viewProducts, report: viewReport, expenses: viewExpenses, team: viewTeam, customers: viewCustomers, settings: viewSettings};
